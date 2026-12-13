/** Starts the APK download. Shared by every "Download" button on the site. */
export function downloadApp() {
  const link = document.createElement('a');
  link.href = '/downloads/app-release.apk';
  link.download = 'JapAura.apk';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
