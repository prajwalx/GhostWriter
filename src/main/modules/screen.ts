import {
  desktopCapturer,
  screen,
  systemPreferences,
  shell,
  dialog,
} from 'electron';
import { Rect } from '../../shared/types';

export const captureScreenArea = async (rect: Rect) => {
  // 1. Get the primary display's scale factor (Critical for High-DPI/Retina screens)
  const primaryDisplay = screen.getPrimaryDisplay();
  const scaleFactor = primaryDisplay.scaleFactor;

  const perm = systemPreferences.getMediaAccessStatus('screen');
  console.log(perm);
  if (perm !== 'granted') {
    console.error('Screen permission not granted!');
    ensureScreenCapturePermission();
  }

  // 2. Grab all screen sources
  const sources = await desktopCapturer.getSources({
    types: ['screen'],
    thumbnailSize: {
      width: primaryDisplay.bounds.width * scaleFactor,
      height: primaryDisplay.bounds.height * scaleFactor,
    },
  });

  // For most users, the first source is the primary screen OR find name="Entire Screen"?
  const primarySource = sources[0];

  // 3. Convert the thumbnail to a Buffer
  // Note: desktopCapturer gives us the whole screen.
  // We send the full image + crop coordinates to a hidden canvas or handle here.
  return {
    image: primarySource.thumbnail.toDataURL(), // Base64 string
    scaleFactor,
  };
};

export async function ensureScreenCapturePermission(): Promise<Boolean> {
  console.log('ensure screen capture permission');
  // 1. Check if we are on macOS; other platforms usually return 'granted' by default
  if (process.platform === 'darwin') {
    const status = systemPreferences.getMediaAccessStatus('screen');
    console.log(status);

    if (status == 'denied') {
      return dialog
        .showMessageBox({
          message: 'Permission Needed: Screen Recording',
          type: 'warning',
          title: 'Permission Needed: Screen Recording',
          detail:
            '⚠️ Unable to capture screen. Please check your system privacy settings to allow [App Name] to record your display.',
        })
        .then(() =>
          shell.openExternal(
            'x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture',
          ),
        )
        .then(
          () => systemPreferences.getMediaAccessStatus('screen') == 'granted',
        );
    }

    if (status !== 'granted') {
      // 2. Trigger the OS permission prompt
      // Attempting to get sources forces macOS to show the "App would like to record" dialog
      await desktopCapturer.getSources({
        types: ['window'],
        fetchWindowIcons: true,
      });

      // 3. Re-check after the attempt (Note: user might still be deciding)
      const updatedStatus = systemPreferences.getMediaAccessStatus('screen');
      console.log(updatedStatus);

      if (updatedStatus === 'denied') {
        // 4. Guide user to settings if they previously denied it
        return dialog
          .showMessageBox({
            message: 'Permission Needed: Screen Recording',
            type: 'warning',
            title: 'Permission Needed: Screen Recording',
            detail:
              '⚠️ Unable to capture screen. Please check your system privacy settings to allow [App Name] to record your display.',
          })
          .then((val) => {
            shell.openExternal(
              'x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture',
            );
          })
          .then(
            () => systemPreferences.getMediaAccessStatus('screen') == 'granted',
          );
      }
    }
  }

  // Windows/Linux or already granted on macOS
  return systemPreferences.getMediaAccessStatus('screen') == 'granted';
}
