const Platform = (() => {
  const android = globalThis.Capacitor?.getPlatform?.() === 'android';
  if (android) document.documentElement.classList.add('android');
  if (window.self !== window.top) document.documentElement.classList.add('embedded');
  const app = android ? Capacitor.Plugins.App : null;
  return {
    preferences: android ? Capacitor.Plugins.Preferences : null,
    wire({back, active}) {
      app?.addListener('backButton', async () => {
        if (!await back()) await app.exitApp();
      });
      app?.addListener('appStateChange', ({isActive}) => active(isActive));
    }
  };
})();
