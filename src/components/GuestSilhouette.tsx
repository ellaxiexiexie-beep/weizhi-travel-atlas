type SilhouetteVariant = "arrival" | "walking" | "train" | "valley";

interface GuestSilhouetteProps {
  variant: SilhouetteVariant;
  className?: string;
  label?: string;
}

function Figure({
  x,
  y,
  scale = 1,
  lean = 0,
  backpack = false,
  luggage = false,
  camera = false,
}: {
  x: number;
  y: number;
  scale?: number;
  lean?: number;
  backpack?: boolean;
  luggage?: boolean;
  camera?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${lean}) scale(${scale})`}>
      <circle cx="0" cy="-82" r="12" />
      <path d="M-13-66c-9 4-15 15-18 29l-12 52 12 4 13-39 2 10-11 53 12 4 18-53 4 2-13 67h17l21-78c5-18-3-32-19-40-7-4-16-7-26-7Z" />
      <path d="m-2-12 18 4 13-41-13-7-18 40Z" />
      {backpack && (
        <path
          d="M-32-61c-15 3-24 17-23 34l4 27 13-2 3-25 10-4-7-30Z"
          opacity=".68"
        />
      )}
      {luggage && (
        <>
          <path d="M35-37h43v37H35z" opacity=".84" />
          <path
            d="M48-37v-13c0-5 3-8 8-8h6c5 0 8 3 8 8v13"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            d="M51 0v8M63 0v8"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      )}
      {camera && (
        <g>
          <path d="M-22-45h28v18h-28z" opacity=".88" />
          <circle cx="-8" cy="-36" r="7" opacity=".42" />
          <path
            d="M-8-27v12M-20-15h24"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
}

export function GuestSilhouette({
  variant,
  className,
  label = "同行者抽象意境群像",
}: GuestSilhouetteProps) {
  const classes = ["guest-silhouette", `guest-silhouette--${variant}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <svg
      className={classes}
      viewBox="0 0 560 230"
      role="img"
      aria-label={`${label}，为独立设计的抽象人物，不还原真实嘉宾肖像`}
      preserveAspectRatio="xMidYMax meet"
    >
      {variant === "arrival" && (
        <>
          <Figure x={52} y={204} scale={0.94} lean={-2} backpack />
          <Figure x={155} y={207} scale={1.04} lean={1} luggage />
          <Figure x={270} y={205} scale={0.98} lean={-1} camera />
          <Figure x={365} y={209} scale={0.9} lean={2} backpack />
          <Figure x={458} y={206} scale={1} lean={-1} luggage />
        </>
      )}

      {variant === "walking" && (
        <>
          <Figure x={48} y={207} scale={0.9} lean={4} backpack />
          <Figure x={136} y={210} scale={1.03} lean={3} luggage />
          <Figure x={238} y={207} scale={0.96} lean={5} camera />
          <Figure x={327} y={211} scale={1.06} lean={2} backpack />
          <Figure x={430} y={207} scale={0.93} lean={4} luggage />
          <path
            d="M8 216h532"
            fill="none"
            stroke="currentColor"
            strokeOpacity=".19"
            strokeWidth="1.5"
          />
        </>
      )}

      {variant === "train" && (
        <>
          <path
            d="M12 35h536v187H12z"
            fill="none"
            stroke="currentColor"
            strokeOpacity=".16"
            strokeWidth="1.5"
          />
          <path
            d="M12 78h536M12 159h536"
            fill="none"
            stroke="currentColor"
            strokeOpacity=".14"
            strokeWidth="1.2"
          />
          <g transform="translate(15 270) scale(1)">
            <Figure x={52} y={0} scale={0.91} lean={-1} backpack />
            <Figure x={150} y={-2} scale={1.01} lean={1} camera />
            <Figure x={254} y={1} scale={0.96} lean={-2} />
            <Figure x={352} y={-1} scale={1.04} lean={1} luggage />
            <Figure x={462} y={2} scale={0.92} lean={-1} backpack />
          </g>
          <path
            d="M0 206h560"
            fill="none"
            stroke="currentColor"
            strokeOpacity=".24"
            strokeWidth="2"
          />
        </>
      )}

      {variant === "valley" && (
        <>
          <path
            d="M2 211c68-35 106-52 158-35 56 18 96 38 151 13 62-29 99-51 157-25 32 15 58 27 90 37"
            fill="none"
            stroke="currentColor"
            strokeOpacity=".17"
            strokeWidth="1.5"
          />
          <Figure x={92} y={211} scale={0.86} lean={-2} backpack />
          <Figure x={177} y={207} scale={0.95} lean={1} camera />
          <Figure x={270} y={210} scale={1} lean={-1} />
          <Figure x={365} y={207} scale={0.9} lean={2} luggage />
          <Figure x={455} y={211} scale={0.97} lean={-2} backpack />
        </>
      )}
    </svg>
  );
}
