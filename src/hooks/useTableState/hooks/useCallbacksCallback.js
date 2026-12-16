import { useEffect } from 'react';

import useStateCallbacks from './useStateCallbacks';

// TODO We should refactor this and move this hook higher up.
// also maybe rename to something like "useContextActions" and maybe the hook to use in tables "useTableToolsAction"
const useCallbacksCallback = (namespace, fn) => {
  const callbacksRef = useStateCallbacks();
  useEffect(() => {
    // TODO the namespace should maybe be an object to make exposing multiple "actions"
    if (typeof fn === 'function') {
      if (callbacksRef?.current) {
        callbacksRef.current[namespace] = fn;
      }
    } else {
      console.warn(
        `Tabletools expected a function for callback "${namespace}", received ${typeof fn}`,
      );
    }
  }, [callbacksRef, namespace, fn]);
};

export default useCallbacksCallback;
