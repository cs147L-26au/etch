import { type ReactNode, useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";

import useReduceMotion from "./useReduceMotion";

type RiseInProps = {
  children: ReactNode;
  /** Plays the entrance when true; renders in place when false. */
  animate: boolean;
  delay?: number;
  distance?: number;
};

/** Fades a child in while it rises into place (the seeds after the packet tears). */
const RiseIn = ({ children, animate, delay = 0, distance = 80 }: RiseInProps) => {
  const reduceMotion = useReduceMotion();
  const skip = !animate || reduceMotion;
  const progress = useRef(new Animated.Value(skip ? 1 : 0)).current;

  useEffect(() => {
    if (skip) {
      progress.setValue(1);

      return;
    }

    Animated.timing(progress, {
      toValue: 1,
      duration: 650,
      delay,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
      useNativeDriver: true,
    }).start();
  }, [skip, delay, progress]);

  return (
    <Animated.View
      style={{
        opacity: progress,
        transform: [
          { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
};

export default RiseIn;
