// TEMPORARY: scroll deceleration stutter bisect on a do-not-merge PR; dev-only labels.
/* oxlint-disable t3code/no-untranslated-copy */
import { useSyncExternalStore } from "react";
import { Pressable, Text } from "react-native";
import { useFrameCallback } from "react-native-reanimated";

const MODES = [
  {
    label: "baseline",
    plainList: false,
    anchoredSpace: true,
    nativeDecorator: false,
    frameCallback: false,
  },
  {
    label: "plain list",
    plainList: true,
    anchoredSpace: false,
    nativeDecorator: false,
    frameCallback: false,
  },
  {
    label: "plain + frame callback",
    plainList: true,
    anchoredSpace: false,
    nativeDecorator: false,
    frameCallback: true,
  },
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

// Keeps the worklets display link running every frame, with no other work.
function FrameCallbackProbe() {
  useFrameCallback(() => {
    "worklet";
  });
  return null;
}

export function ScrollExperimentPill(props: { readonly top: number }) {
  const mode = useScrollExperiment();
  return (
    <>
      {mode.frameCallback ? <FrameCallbackProbe /> : null}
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
