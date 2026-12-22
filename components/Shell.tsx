export default function Shell({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen text-[#f2ede5] bg-[radial-gradient(circle_at_50%_0%,rgba(201,169,110,.09),transparent_45%),linear-gradient(#090909,#000)] pb-24">
      <div className="mx-auto max-w-[1100px] px-4 sm:px-6 pt-10 sm:pt-14">
        <div className="mb-8 sm:mb-10">
          <div className="mb-2 text-[9px] sm:text-[10px] uppercase tracking-[0.4em] text-zinc-600">{kicker}</div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">{title}</h1>
        </div>
        {children}
      </div>
    </div>
  );
}