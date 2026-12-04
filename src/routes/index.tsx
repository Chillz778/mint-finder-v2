import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleHelp,
  Layers3,
  Search,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";

import { checkWallet } from "@/lib/checker.functions";
import { CHAIN_OPTIONS, chainLabel, detectWalletKind, type ResultItem } from "@/lib/chains";

export const Route = createFileRoute("/")({
  component: Index,
});

const filters = ["All results", "Public mint", "Gated mint"] as const;
type Filter = (typeof filters)[number];

function statusLabel(item: ResultItem) {
  switch (item.status) {
    case "eligible":
      if (item.eligibility_type === "public") {
        if (item.eligibility_verified) return "Eligible for public phase";
        return item.source === "opensea" ? "Public stage listed" : "Owner-listed public mint";
      }
      return "Eligible";
    case "not_eligible":
      return "Not eligible";
    case "sign_in":
      return "OpenSea sign-in required";
    case "check_site":
      return "Check project site";
    case "unknown":
      return "Could not verify";
  }
}

function sourceLabel(item: ResultItem) {
  return item.eligibility_verified ? "OpenSea eligibility check" : "OpenSea drop listing";
}

function formatCheckedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "time unavailable";
  return `${new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(date)} WAT`;
}

function ResultProvenance({ item }: { item: ResultItem }) {
  return (
    <div className="result-provenance" aria-label="Result source and check time">
      <span>{sourceLabel(item)}</span>
      {item.source_url ? (
        <a href={item.source_url} target="_blank" rel="noreferrer">
          View source <ArrowUpRight size={12} />
        </a>
      ) : (
        <span>Source link unavailable</span>
      )}
      <span>Checked {formatCheckedAt(item.checked_at)}</span>
    </div>
  );
}

function chainDotClass(chain: string) {
  if (chain === "solana") return "sol-dot";
  if (chain === "robinhood") return "rh-dot";
  if (chain === "base") return "base-dot";
  return "eth-dot";
}

function gatedStatusLabel(item: ResultItem) {
  if (item.status === "sign_in") return "Gated stage listed";
  if (item.status === "unknown") return "Could not verify";
  return statusLabel(item);
}

function Index() {
  const [wallet, setWallet] = useState("");
  const [walletMessage, setWalletMessage] = useState("");
  const [walletError, setWalletError] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [results, setResults] = useState<ResultItem[] | null>(null);
  const [sourceWarning, setSourceWarning] = useState("");
  const [filter, setFilter] = useState<Filter>("All results");
  const [query, setQuery] = useState("");
  const gatedItems = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();
    return (results ?? []).filter(
      (item) =>
        item.eligibility_type !== "public" &&
        (!searchTerm ||
          item.name.toLowerCase().includes(searchTerm) ||
          (item.x_handle ?? "").toLowerCase().includes(searchTerm)),
    );
  }, [query, results]);

  const visibleDrops = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();
    return (results ?? []).filter((drop) => {
      if (drop.eligibility_type !== "public" || filter === "Gated mint") return false;
      const matchesFilter = filter === "All results" || filter === "Public mint";
      const matchesSearch =
        !searchTerm ||
        drop.name.toLowerCase().includes(searchTerm) ||
        (drop.x_handle ?? "").toLowerCase().includes(searchTerm);
      return matchesFilter && matchesSearch;
    });
  }, [filter, query, results]);

  async function handleWalletSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const kind = detectWalletKind(wallet);

    if (!kind) {
      setWalletError("Enter a valid EVM (0x...) or Solana address.");
      setWalletMessage("");
      return;
    }

    setIsChecking(true);
    setWalletError("");
    setWalletMessage("");
    setResults(null);
    setSourceWarning("");
    setFilter("All results");

    try {
      const response = await checkWallet({ data: { address: wallet.trim() } });
      if (response.error) {
        setWalletError(response.error);
        return;
      }
      setResults(response.items);
      setSourceWarning(response.sourceWarning ?? "");
      setWalletMessage(
        `Scanned the matching networks for ${wallet.trim().slice(0, 6)}…${wallet.trim().slice(-4)}. Your address was not stored.`,
      );
    } catch (error) {
      console.error("Wallet eligibility check failed", error);
      setWalletError(
        "We couldn't complete the check. Please try again later or contact the site owner.",
      );
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <div className="finder-app">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Mint Finder home">
          <img className="brand-logo" src="/mintfinder-logo.svg" alt="" />
          <span>
            mint<span className="brand-light">finder</span>
          </span>
        </a>

        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-active" href="#drops">
            Explore drops
          </a>
          <a href="#how-it-works">How it works</a>
        </nav>

        <div className="header-note">
          <span className="live-dot" />4 supported networks
        </div>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow">
              <span /> THE MINT RADAR
            </div>
            <h1>
              Your next mint
              <br />
              might be <span>closer</span> than you think.
            </h1>
            <p className="hero-description">
              Browse OpenSea drop listings across Ethereum, Base, Robinhood Chain, and Solana. Mint
              Finder never connects to your wallet or asks you to sign a message.
            </p>
            <div className="hero-proof">
              <span>
                <ShieldCheck size={16} /> Read-only by design
              </span>
              <span className="proof-divider" />
              <span>No seed phrase. Ever.</span>
            </div>
          </div>

          <div className="scan-card">
            <div className="scan-card-heading">
              <div className="scan-icon">
                <Wallet size={19} />
              </div>
              <div>
                <h2>Check a wallet</h2>
                <p>Paste a public address to get started</p>
              </div>
              <button className="help-button" type="button" aria-label="About wallet checks">
                <CircleHelp size={18} />
              </button>
            </div>
            <form className="wallet-form" onSubmit={handleWalletSubmit} noValidate>
              <label className="sr-only" htmlFor="wallet-address">
                Wallet address
              </label>
              <input
                id="wallet-address"
                autoComplete="off"
                spellCheck={false}
                disabled={isChecking}
                value={wallet}
                onChange={(event) => {
                  const nextWallet = event.target.value;
                  setWallet(nextWallet);
                  setWalletMessage("");
                  setWalletError("");
                }}
                placeholder="0x... EVM or Solana address"
              />
              <button type="submit" disabled={isChecking}>
                {isChecking ? "Checking..." : "Check address"}{" "}
                {!isChecking && <ArrowRight size={16} />}
              </button>
            </form>
            <p className="wallet-check-helper">
              Paste a public address to choose which networks to scan. This does not confirm
              wallet-specific eligibility. Mint Finder does not connect to wallets or verify OpenSea
              gated phases.
            </p>
            <div className="supported-chains">
              <span>NETWORKS</span>
              {CHAIN_OPTIONS.map((chain) => (
                <span className="chain-label" key={chain.value}>
                  <i className={`chain-dot ${chainDotClass(chain.value)}`} /> {chain.label}
                </span>
              ))}
            </div>
            {walletMessage && (
              <p className="wallet-feedback" role="status">
                {walletMessage}
              </p>
            )}
            {walletError && (
              <p className="wallet-feedback feedback-error" role="alert">
                {walletError}
              </p>
            )}
          </div>
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
        </section>

        <section className="trust-strip" aria-label="Product benefits">
          <div>
            <ShieldCheck size={17} />
            <span>Address only; no wallet connection</span>
          </div>
          <span className="trust-separator" />
          <div>
            <Layers3 size={17} />
            <span>Four networks, one simple check</span>
          </div>
          <span className="trust-separator" />
          <div>
            <Sparkles size={17} />
            <span>Find drops worth watching</span>
          </div>
          <span className="preview-disclaimer">Address used to select networks; not stored</span>
        </section>

        <section className="drops-section" id="drops">
          <div className="section-heading">
            <div>
              <div className="section-kicker">YOUR RESULTS</div>
              <h2>
                Your mint radar<span>.</span>
              </h2>
              <p>Search current OpenSea listings by project name or X handle.</p>
            </div>
            <label className="search-field">
              <Search size={17} />
              <span className="sr-only">Search projects</span>
              <input
                id="project-search"
                name="project-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search results or @handle"
              />
              <kbd>/</kbd>
            </label>
          </div>

          <div className="drop-toolbar">
            <div className="filter-list" role="group" aria-label="Filter results">
              {filters.map((item) => (
                <button
                  className={`filter-button ${filter === item ? "filter-selected" : ""}`}
                  key={item}
                  onClick={() => setFilter(item)}
                  type="button"
                  aria-pressed={filter === item}
                >
                  {item === "Public mint" && <Check size={14} />}
                  {item}
                </button>
              ))}
            </div>
          </div>

          {!isChecking && filter !== "Public mint" && gatedItems.length > 0 && (
            <section className="whitelist-section" aria-labelledby="whitelist-heading">
              <div className="whitelist-heading">
                <div>
                  <div className="section-kicker">OPENSEA GATED STAGES</div>
                  <h3 id="whitelist-heading">Gated mint listings</h3>
                  <p>
                    OpenSea lists these stages as gated. Mint Finder cannot confirm whether this
                    address is on a whitelist; check the phase directly on OpenSea.
                  </p>
                </div>
              </div>
              <div className="whitelist-grid">
                {gatedItems.map((item) => (
                  <article className="whitelist-card" key={item.key}>
                    <div className="whitelist-card-title">
                      <div>
                        <h4>{item.name}</h4>
                        {item.x_handle && (
                          <a
                            className="x-handle"
                            href={`https://x.com/${item.x_handle.replace(/^@/, "")}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            @{item.x_handle.replace(/^@/, "")}
                          </a>
                        )}
                      </div>
                      <span
                        className={`whitelist-status ${item.status === "eligible" ? "whitelist-status-yes" : item.status === "not_eligible" ? "whitelist-status-no" : ""}`}
                      >
                        {gatedStatusLabel(item)}
                      </span>
                    </div>
                    <p>{item.detail}</p>
                    <ResultProvenance item={item} />
                    <div className="whitelist-card-footer">
                      <span className="chain-pill">
                        <i className={`chain-dot ${chainDotClass(item.chain)}`} />
                        {chainLabel(item.chain)}
                      </span>
                      {item.mint_url && (
                        <a href={item.mint_url} target="_blank" rel="noreferrer">
                          Project site <ArrowUpRight size={13} />
                        </a>
                      )}
                    </div>
                    {item.status === "sign_in" && (
                      <div className="eligibility-action">
                        <span>Mint Finder does not verify this wallet-specific OpenSea phase.</span>
                        {item.opensea_slug && (
                          <a
                            href={`https://opensea.io/collection/${encodeURIComponent(
                              item.opensea_slug,
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Check on OpenSea <ArrowUpRight size={13} />
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {isChecking ? (
            <div className="empty-state" role="status">
              <span className="loading-ring" />
              <h3>Scanning OpenSea listings</h3>
              <p>Looking for featured, upcoming, and recently minted OpenSea drops.</p>
            </div>
          ) : visibleDrops.length > 0 ? (
            <section className="result-group" aria-labelledby="public-mint-heading">
              <div className="result-group-heading">
                <div className="section-kicker">PUBLIC MINTS</div>
                <h3 id="public-mint-heading">Public mint</h3>
                <p>
                  These public stages are listed as open to all wallets; they are not
                  wallet-specific checks.
                </p>
              </div>
              <div className="drop-grid">
                {visibleDrops.map((drop, index) => (
                  <article className="drop-card" key={drop.key}>
                    <div className={`drop-art ${drop.image ? "drop-art-image" : "bloom"}`}>
                      {drop.image && (
                        <img src={drop.image} alt="" loading="lazy" referrerPolicy="no-referrer" />
                      )}
                      {!drop.image && (
                        <span className="art-emblem">{drop.name.slice(0, 2).toUpperCase()}</span>
                      )}
                      <span
                        className={`status-tag ${drop.status === "eligible" ? "status-eligible" : drop.status === "not_eligible" ? "status-not-eligible" : "status-check"}`}
                      >
                        {drop.status === "eligible" && <Check size={12} />}
                        {statusLabel(drop)}
                      </span>
                      <span className="art-index">0{index + 1}</span>
                    </div>
                    <div className="drop-card-content">
                      <div className="drop-title-row">
                        <div>
                          <h3>{drop.name}</h3>
                          {drop.x_handle && (
                            <a
                              className="x-handle"
                              href={`https://x.com/${drop.x_handle.replace(/^@/, "")}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              @{drop.x_handle.replace(/^@/, "")}
                            </a>
                          )}
                        </div>
                        {drop.mint_url ? (
                          <a
                            href={drop.mint_url}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open ${drop.name} mint or project site`}
                          >
                            <ArrowUpRight className="card-arrow" size={18} />
                          </a>
                        ) : (
                          <ArrowUpRight className="card-arrow" size={18} />
                        )}
                      </div>
                      <p className="drop-description">{drop.detail}</p>
                      <ResultProvenance item={drop} />
                      <div className="drop-card-footer">
                        <span className="chain-pill">
                          <i className={`chain-dot ${chainDotClass(drop.chain)}`} />
                          {chainLabel(drop.chain)}
                        </span>
                        <span className="drop-date">
                          {[drop.start_time, drop.price].filter(Boolean).join(" · ") ||
                            "Details pending"}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : filter === "All results" && gatedItems.length > 0 ? (
            <div className="empty-state">
              <Search size={22} />
              <h3>Gated listings are shown above</h3>
              <p>No public mint listings match this wallet check.</p>
            </div>
          ) : results ? (
            <div className="empty-state">
              <Search size={22} />
              <h3>{query ? "No matching results" : "No matching mint opportunities"}</h3>
              <p>
                {query
                  ? "Try another project name or X handle."
                  : "No matching OpenSea listings were found for these networks. This doesn't cover every mint site."}
              </p>
              {query && (
                <button type="button" onClick={() => setQuery("")}>
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <Search size={22} />
              <h3>Ready when you are</h3>
              <p>
                Enter a supported EVM or Solana address above to browse the OpenSea listings for
                those networks.
              </p>
            </div>
          )}
          {sourceWarning ? (
            <div className="sample-note feedback-error" role="status">
              <span className="sample-note-icon">
                <CircleHelp size={15} />
              </span>
              <p>{sourceWarning}</p>
            </div>
          ) : results ? (
            <div className="sample-note">
              <span className="sample-note-icon">
                <CircleHelp size={15} />
              </span>
              <p>
                <strong>Coverage note.</strong> Each result names its source and check time. Public
                stage listings do not confirm wallet-specific eligibility or guarantee a mint is
                still open. OpenSea discovery scans its featured, upcoming, and recently minted
                lists, up to 80 results per check; it is not a complete catalog. Exhausted drops
                with confirmed supply are omitted. If supply, eligibility, or a listing page could
                not be verified, the result says so. Mint Finder does not confirm wallet-specific
                whitelist eligibility. Recheck phase and availability on the project’s official site
                immediately before minting.
              </p>
            </div>
          ) : null}
        </section>

        <section className="how-section" id="how-it-works">
          <div className="how-heading">
            <div className="section-kicker">SIMPLE BY DESIGN</div>
            <h2>From address to opportunity.</h2>
          </div>
          <div className="how-steps">
            <div className="how-step">
              <span className="step-number">01</span>
              <div className="step-icon">
                <Wallet size={19} />
              </div>
              <h3>Paste an address</h3>
              <p>
                Use a public wallet address. Mint Finder never requests wallet access or signatures.
              </p>
            </div>
            <div className="step-connector" />
            <div className="how-step">
              <span className="step-number">02</span>
              <div className="step-icon">
                <Search size={19} />
              </div>
              <h3>Check across chains</h3>
              <p>Browse OpenSea mint listings on the selected networks.</p>
            </div>
            <div className="step-connector" />
            <div className="how-step">
              <span className="step-number">03</span>
              <div className="step-icon">
                <Sparkles size={19} />
              </div>
              <h3>Choose what’s next</h3>
              <p>Review project details and head to the official source when ready.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#top">
          <img className="brand-logo" src="/mintfinder-logo.svg" alt="" />
          <span>
            mint<span className="brand-light">finder</span>
          </span>
        </a>
        <span>Stay curious. Mint carefully.</span>
        <span className="footer-note">Always verify a mint on the project’s official site.</span>
      </footer>
    </div>
  );
}
