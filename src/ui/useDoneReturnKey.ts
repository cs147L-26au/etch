import { useEffect, useState } from "react";
import type { ReturnKeyTypeOptions } from "react-native";

/**
 * The keyboard's Done key (the blue check on iOS), for a TextInput's `returnKeyType`.
 *
 * Why not just `returnKeyType="done"`: on iOS, React Native reuses native text
 * inputs. When a reused one switches between one line and multiline, it gets a
 * new native view that loses its return key, and React Native does not set it
 * again because the prop looks unchanged ("done" before and after). Starting at
 * "default" and switching to "done" after mount is always a change, so it sticks.
 */
const useDoneReturnKey = (): ReturnKeyTypeOptions => {
  const [returnKeyType, setReturnKeyType] = useState<ReturnKeyTypeOptions>("default");

  useEffect(() => {
    setReturnKeyType("done");
  }, []);

  return returnKeyType;
};

export default useDoneReturnKey;
