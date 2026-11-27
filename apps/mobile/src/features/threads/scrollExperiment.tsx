// TEMPORARY: scroll deceleration stutter bisect on a do-not-merge PR; dev-only labels.
/* oxlint-disable t3code/no-untranslated-copy */
import { useSyncExternalStore } from "react";
import { Pressable, Text } from "react-native";
import {
  useAnimatedReaction,
  useAnimatedRef,
  useDerivedValue,
  useScrollViewOffset,
  type AnimatedRef,
} from "react-native-reanimated";

const MODES = [
  { label: "baseline", plainList: false, animatedProps: true, scrollWorklets: false },
  { label: "plain list", plainList: true, animatedProps: true, scrollWorklets: false },
  {
    label: "keyboard, no animated props",
    plainList: false,
    animatedProps: false,
    scrollWorklets: false,
  },
  { label: "plain + scroll worklets", plainList: true, animatedProps: true, scrollWorklets: true },
] as const;

let index = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useScrollExperiment() {
  return MODES[useSyncExternalStore(subscribe, () => index)] ?? MODES[0];
}

// Scroll-driven worklet load like the keyboard wrapper's: an offset tracker, a derived value
// that reads it on every event, and a reaction.
export function useExperimentScrollWorklets(): AnimatedRef<never> {
  const ref = useAnimatedRef<never>();
  const offset = useScrollViewOffset(ref);
  const clamped = useDerivedValue(() => Math.min(offset.value, 1_000_000));
  useAnimatedReaction(
    () => clamped.value > 50,
    () => {},
  );
  return ref;
}

export function ScrollExperimentPill(props: { readonly top: number }) {
  const mode = useScrollExperiment();
  return (
    <>
      <Pressable
        onPress={() => {
          index = (index + 1) % MODES.length;
          for (const listener of listeners) listener();
        }}
        style={{
          position: "absolute",
          top: props.top,
          left: 16,
          zIndex: 1000,
          backgroundColor: "#d00",
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderRadius: 999,
        }}
      >
        <Text style={{ color: "white", fontSize: 12, fontWeight: "600" }}>exp: {mode.label}</Text>
      </Pressable>
    </>
  );
}
