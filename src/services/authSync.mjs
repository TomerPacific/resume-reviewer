// Keep Firebase as the source of truth; mount only after the first auth event.
export function startAuthSync({ auth, onAuthStateChanged, store, mountApp }) {
  let mounted = false;
  return onAuthStateChanged(auth, (user) => {
    store.dispatch('syncAuthUser', user);
    if (!mounted) {
      mounted = true;
      mountApp();
    }
  });
}
