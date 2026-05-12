import { useEffect, useRef } from 'react';

/**
 * Custom hook to execute a callback at a specified interval.
 * 
 * @param {Function} callback - The function to be executed.
 * @param {number|null} delay - The delay in milliseconds. If null, the interval is cleared.
 */
export const useAutoRefresh = (callback, delay) => {
  const savedCallback = useRef();

  // Remember the latest callback.
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the interval.
  useEffect(() => {
    function tick() {
      if (savedCallback.current) {
        savedCallback.current();
      }
    }
    if (delay !== null) {
      const id = setInterval(tick, delay);
      return () => clearInterval(id);
    }
  }, [delay]);
};
