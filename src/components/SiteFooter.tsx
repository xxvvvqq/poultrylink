import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  const col = "space-y-2 text-sm text-muted-foreground";
  const a = "hover:text-foreground";
  return (
    <footer className="mt-12 border-t border-border bg-card">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <p className="font-bold">PoultryLink</p>
          <p className="mt-2 text-sm text-muted-foreground">Buy poultry directly from local farmers.</p>
          <p className="mt-3 text-sm text-muted-foreground">Nigeria · Nigerian Naira (₦)</p>
        </div>
        <ul className={col}>
          <li><Link to="/marketplace" className={a}>Browse Poultry</Link></li>
          <li><Link to="/farms" className={a}>Farms</Link></li>
          <li><Link to="/requests" className={a}>Requests</Link></li>
          <li><Link to="/how-it-works" className={a}>How It Works</Link></li>
        </ul>
        <ul className={col}>
          <li><Link to="/auth" search={{ mode: "signup", role: "buyer" }} className={a}>For Buyers</Link></li>
          <li><Link to="/auth" search={{ mode: "signup", role: "farmer" }} className={a}>For Farmers</Link></li>
        </ul>
        <ul className={col}>
          <li><Link to="/about" className={a}>About</Link></li>
          <li><Link to="/contact" className={a}>Contact</Link></li>
          <li><Link to="/terms" className={a}>Terms</Link></li>
          <li><Link to="/privacy" className={a}>Privacy</Link></li>
        </ul>
      </div>
      <p className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} PoultryLink
      </p>
    </footer>
  );
}

export function HowItWorks() {
  const Step = ({ n, t, d }: { n: number; t: string; d: string }) => (
    <li className="flex gap-3">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-sm bg-primary text-sm font-semibold text-primary-foreground">{n}</span>
      <div>
        <p className="font-medium">{t}</p>
        <p className="text-sm text-muted-foreground">{d}</p>
      </div>
    </li>
  );
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-md border border-border bg-card p-5">
        <h3 className="font-semibold">For buyers</h3>
        <ol className="mt-4 space-y-4">
          <Step n={1} t="Search" d="Find poultry available near you." />
          <Step n={2} t="Connect" d="Contact the farmer and confirm availability." />
          <Step n={3} t="Buy" d="Arrange pickup or delivery." />
        </ol>
      </div>
      <div className="rounded-md border border-border bg-card p-5">
        <h3 className="font-semibold">For farmers</h3>
        <ol className="mt-4 space-y-4">
          <Step n={1} t="List" d="Show what you currently have." />
          <Step n={2} t="Respond" d="See buyers looking for poultry." />
          <Step n={3} t="Sell" d="Connect directly with buyers." />
        </ol>
      </div>
    </div>
  );
}
