export default function AngketLoading() {
  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="h-36 w-full animate-pulse rounded-3xl bg-muted/80" />
      <div className="space-y-3">
        <div className="h-20 animate-pulse rounded-2xl bg-muted/70" />
        <div className="h-20 animate-pulse rounded-2xl bg-muted/70" />
        <div className="h-20 animate-pulse rounded-2xl bg-muted/70" />
        <div className="h-20 animate-pulse rounded-2xl bg-muted/70" />
      </div>
    </div>
  );
}
