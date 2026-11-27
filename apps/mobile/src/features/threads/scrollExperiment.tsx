// TEMPORARY: scroll deceleration stutter bisect on a do-not-merge PR; dev-only labels.
/* oxlint-disable t3code/no-untranslated-copy */
import { useSyncExternalStore } from "react";
import { Pressable, Text } from "react-native";

const MODES = [
  { label: "baseline", plainList: false, anchoredSpace: true, nativeDecorator: false },
  { label: "plain list", plainList: true, anchoredSpace: false, nativeDecorator: false },
  {
    label: "plain + native decorator",
    plainList: true,
    anchoredSpace: false,
    nativeDecorator: true,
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

export function ScrollExperimentPill(props: { readonly top: number }) {
  const mode = useScrollExperiment();
  return (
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
  );
}
