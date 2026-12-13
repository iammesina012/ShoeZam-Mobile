import { useEffect, useState } from "react";

// A countdown in whole seconds, used to space out "send email" buttons.
// Call start(seconds) to begin; secondsLeft counts down to 0.
export function useCooldown() {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);

    return () => clearTimeout(timer);
  }, [secondsLeft]);

  return { secondsLeft, start: setSecondsLeft };
}
