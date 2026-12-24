export default function RouteLoading() {
  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="h-36 w-full animate-pulse rounded-3xl bg-muted/80" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <div className="h-40 animate-pulse rounded-2xl bg-muted/70" />
          <div className="h-40 animate-pulse rounded-2xl bg-muted/70" />
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-muted/70" />
      </div>
    </div>
  );
}
