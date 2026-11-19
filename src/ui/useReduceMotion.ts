import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

/** True when the user asked the system to reduce motion. Animations then skip to the end. */
const useReduceMotion = (): boolean => {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);

    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);

    return () => subscription.remove();
  }, []);

  return reduceMotion;
};

export default useReduceMotion;
