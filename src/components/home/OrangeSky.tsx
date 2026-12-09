/** Orange band background with soft white "clouds", our take on the reference's blue sky. */
export default function OrangeSky() {
  return (
    <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-orange-soft via-orange to-[#e05500]" />
      <div className="absolute -start-32 -top-24 h-80 w-[36rem] rounded-full bg-white/25 blur-3xl" />
      <div className="absolute -end-24 top-1/3 h-72 w-[30rem] rounded-full bg-white/20 blur-3xl" />
      <div className="absolute -bottom-32 start-1/4 h-72 w-[40rem] rounded-full bg-[#ffd3a8]/40 blur-3xl" />
    </div>
  );
}
