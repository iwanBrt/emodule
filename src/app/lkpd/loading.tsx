export default function LkpdLoading() {
  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="grid grid-cols-3 gap-2.5">
        <div className="h-14 animate-pulse rounded-2xl bg-muted/70" />
        <div className="h-14 animate-pulse rounded-2xl bg-muted/70" />
        <div className="h-14 animate-pulse rounded-2xl bg-muted/70" />
      </div>
      <div className="h-36 w-full animate-pulse rounded-3xl bg-muted/80" />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="h-96 animate-pulse rounded-2xl bg-muted/70" />
        <div className="h-64 animate-pulse rounded-2xl bg-muted/70" />
      </div>
    </div>
  );
}
