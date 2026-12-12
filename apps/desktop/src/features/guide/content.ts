import type { ROUTES } from "@/app/routes";

/**
 * The in-app guide, written as data so the page stays consistent and can be tested.
 * Keep every statement here true to what the app does.
 */

export type Block =
  | { type: "p"; text: string }
  | { type: "steps"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "tip"; text: string }
  | { type: "warn"; text: string }
  | { type: "faq"; items: { q: string; a: string }[] }
  | { type: "shortcuts" };

export interface GuideSection {
  id: string;
  title: string;
  icon: string;
  summary: string;
  /** Route of the tool this section explains, for the "Open" button. */
  route?: (typeof ROUTES)[keyof typeof ROUTES];
  blocks: Block[];
}

export const guideSections: GuideSection[] = [
  {
    id: "start",
    title: "Getting started",
    icon: "Rocket",
    summary: "What CyberDesk is and how to move around.",
    route: "/dashboard",
    blocks: [
      {
        type: "p",
        text: "CyberDesk is a toolkit for checking networks and security from your own computer. Everything runs locally: there is no account, no cloud and nothing is saved to disk.",
      },
      {
        type: "steps",
        items: [
          "Pick a tool in the sidebar, or press Ctrl+K and type its name.",
          "Fill in the form (usually a host name such as example.com) and press the main button.",
          "Read the result. Each tool explains what it found in plain words.",
          "Press Add to report under a result to keep it, then export everything from Reports.",
        ],
      },
      {
        type: "tip",
        text: "The dot in the top bar shows whether the CyberDesk backend is running. If it says Backend offline, restart the app.",
      },
    ],
  },
  {
    id: "network",
    title: "Network Analysis",
    icon: "Network",
    summary: "Your connection, latency, open ports and adapters.",
    route: "/network",
    blocks: [
      { type: "p", text: "Network Analysis has four tabs." },
      {
        type: "table",
        head: ["Tab", "What it does"],
        rows: [
          ["Overview", "Your IP address, gateway, DNS servers and whether the internet is reachable."],
          ["Latency", "Measures how long it takes to open a connection to a host, repeated up to 10 times."],
          ["Port check", "Tests which TCP ports on a host accept connections (up to 32 at once)."],
          ["Adapters", "Every network adapter with its addresses, speed and traffic counters."],
        ],
      },
      {
        type: "p",
        text: "Latency is measured as TCP connect time, so it needs no administrator rights. It is close to, but not identical to, a ping.",
      },
      {
        type: "table",
        head: ["Result", "Meaning"],
        rows: [
          ["Average under 50 ms", "Very good connection to that host."],
          ["Average 50 to 150 ms", "Normal for distant servers."],
          ["Average over 150 ms", "Slow. Try again, or test a closer host to find where the delay is."],
          ["Jitter over 30 ms", "Unstable connection. Calls and games will stutter."],
          ["Any packet loss", "Some connection attempts got no answer. Repeated loss points at Wi-Fi or ISP trouble."],
        ],
      },
      {
        type: "table",
        head: ["Port state", "Meaning"],
        rows: [
          ["open", "A service answered. Something is listening on that port."],
          ["closed", "The host answered but refused. Nothing listens there."],
          ["filtered", "No answer at all. Usually a firewall is silently dropping the traffic."],
        ],
      },
      {
        type: "warn",
        text: "Only test hosts you own or have permission to test. Port checks on other people's systems can be unwelcome or illegal.",
      },
    ],
  },
  {
    id: "dns",
    title: "DNS Tools",
    icon: "Globe",
    summary: "Look up records and compare resolvers.",
    route: "/dns",
    blocks: [
      {
        type: "steps",
        items: [
          "Type a domain (example.com) or an IP address.",
          "Choose which record types to fetch, and which resolver to ask.",
          "Press Look up. An IP address does a reverse lookup (PTR) automatically.",
        ],
      },
      {
        type: "table",
        head: ["Record", "What it holds"],
        rows: [
          ["A / AAAA", "The IPv4 / IPv6 address of the name."],
          ["MX", "Which servers receive the domain's email (lower number is tried first)."],
          ["TXT", "Free text: email security rules (SPF, DKIM, DMARC), site verification codes."],
          ["NS", "The name servers that are in charge of the domain."],
          ["CNAME", "An alias that points the name at another name."],
          ["SOA", "Administrative data about the zone."],
          ["CAA", "Which certificate authorities may issue certificates for the domain."],
          ["PTR", "The name behind an IP address (reverse lookup)."],
        ],
      },
      {
        type: "tip",
        text: "Run the same lookup with System, Cloudflare and Google. If the answers differ, your system DNS (often the router) is filtering, caching old data or being tampered with.",
      },
    ],
  },
  {
    id: "tls",
    title: "SSL/TLS Inspector",
    icon: "Certificate",
    summary: "Read a server's certificate and see what is wrong with it.",
    route: "/ssl",
    blocks: [
      {
        type: "p",
        text: "Enter a host name (and a port if it is not 443). CyberDesk connects, reads the certificate, and lists findings. Broken certificates are still shown, so you can see exactly why they fail.",
      },
      {
        type: "table",
        head: ["Finding", "What to do"],
        rows: [
          ["Expired / expires soon", "Renew the certificate. Browsers refuse expired ones."],
          ["Not valid for this host name", "The certificate was issued for a different name. Check the Names list."],
          ["Not issued by a trusted authority", "Self-signed or private CA. Fine for internal tools, not for public sites."],
          ["Weak signature or key", "SHA-1 signatures and RSA keys under 2048 bit are no longer safe. Reissue."],
        ],
      },
      {
        type: "warn",
        text: "Trust is judged against the Mozilla root list built into CyberDesk, not the Windows store. A company network that inspects HTTPS will show as untrusted here even if your browser accepts it.",
      },
    ],
  },
  {
    id: "system",
    title: "System & health check",
    icon: "Server",
    summary: "Your hardware, and a one-click connection test.",
    route: "/system",
    blocks: [
      {
        type: "p",
        text: "The System page shows your operating system, processor cores, memory use and the CyberDesk runtime. The health check then tests six things in order and tells you which one is broken.",
      },
      {
        type: "table",
        head: ["Check", "If it fails"],
        rows: [
          ["Network connection", "No IPv4 address. Check Wi-Fi or the cable."],
          ["Default gateway", "No route out. Restart the router or reconnect."],
          ["DNS servers", "None configured. Set one (for example 1.1.1.1) in your adapter settings."],
          ["Internet reachability", "Cannot reach 1.1.1.1. The router is up but the internet is not."],
          ["Name resolution", "Internet works but names do not resolve: DNS problem."],
          ["Secure connections", "HTTPS certificate could not be verified. Something may be intercepting traffic."],
        ],
      },
    ],
  },
  {
    id: "task-manager",
    title: "Task Manager",
    icon: "ListChecks",
    summary: "Running programs grouped by app, with Windows services nested under Windows.",
    route: "/task-manager",
    blocks: [
      {
        type: "p",
        text: "Task Manager lists everything that is running and puts the many processes of one program under a single name, so Discord, Spotify, Visual Studio Code or PostgreSQL each appear once. Click a row (or its arrow) to open it and see the individual processes.",
      },
      {
        type: "table",
        head: ["Tab", "What it shows"],
        rows: [
          ["Apps", "Programs that have a window open right now."],
          ["Background", "Programs running without a window: databases, sync tools, helpers."],
          ["Windows", "Windows itself. Its Services row opens a dropdown of every Windows service and whether it is running."],
        ],
      },
      {
        type: "p",
        text: "A service that belongs to a program sits inside that program: the PostgreSQL service is listed under PostgreSQL. Services run by Windows are under Windows.",
      },
      {
        type: "table",
        head: ["To do this", "Do this"],
        rows: [
          ["Find something", "Type in the search box: it matches app names, process names, services and PIDs. Matching groups open by themselves."],
          ["Regroup", "Drag a program or service onto another group, or open its ... menu and choose Move to group. Type a new name to make a new group."],
          ["Undo a regroup", "Open the group's ... menu and choose Undo my changes, or open Your groups to remove one rule or reset all."],
          ["Keep your groups", "They are kept in memory only. Open Your groups, press Export, and Import the file next time."],
          ["Close a program", "Open the ... menu and choose End task (one process) or End all (the whole group). You are asked to confirm first."],
          ["Items with a lock", "Windows or another user owns them, so a normal program may not end them. They show Needs administrator. Close CyberDesk and start it with Run as administrator to manage them."],
        ],
      },
      {
        type: "warn",
        text: "Ending a task closes it immediately and unsaved work is lost. Processes that Windows needs to stay alive, and CyberDesk itself, are protected and always skipped, even as administrator. If a PID was reused by another program since the list refreshed, CyberDesk refuses to end it.",
      },
      {
        type: "tip",
        text: "CPU and memory update every few seconds; change the rate or pause it at the top. Memory is the working set, the same number Windows Task Manager shows by default.",
      },
    ],
  },
  {
    id: "security",
    title: "Security Toolbox",
    icon: "Lock",
    summary: "Passwords, hashes, file integrity and entropy.",
    route: "/security",
    blocks: [
      {
        type: "table",
        head: ["Tool", "Use it to"],
        rows: [
          ["Password Generator", "Create strong random passwords with the character sets you choose."],
          ["Hash Generator", "Compute MD5, SHA-1, SHA-256, SHA-512 or BLAKE3 of text."],
          ["File Hash", "Compute hashes of a file to verify a download against the publisher's value."],
          ["Compare Hashes", "Check that two hashes match (case and spaces are ignored)."],
          ["Entropy", "Estimate how hard a password is to guess, in bits."],
        ],
      },
      {
        type: "tip",
        text: "Use SHA-256 or BLAKE3 for verifying files. MD5 and SHA-1 are fine for catching accidental corruption but not for security.",
      },
    ],
  },
  {
    id: "reports",
    title: "Reports",
    icon: "FileText",
    summary: "Collect results and export them.",
    route: "/reports",
    blocks: [
      {
        type: "steps",
        items: [
          "Run a check in any tool and press Add to report under the result.",
          "Open Reports to review everything you collected. Remove what you do not need.",
          "Export as Markdown (readable) or JSON (for scripts), or copy it.",
        ],
      },
      {
        type: "warn",
        text: "The report only lives in memory. If you close CyberDesk before exporting, it is gone. This is by design: nothing is stored.",
      },
    ],
  },
  {
    id: "shortcuts",
    title: "Keyboard shortcuts",
    icon: "Keyboard",
    summary: "Move around without the mouse.",
    blocks: [{ type: "shortcuts" }],
  },
  {
    id: "privacy",
    title: "Privacy & safety",
    icon: "ShieldOk",
    summary: "What CyberDesk connects to, and what it never does.",
    blocks: [
      {
        type: "table",
        head: ["Action", "Connects to"],
        rows: [
          ["Latency, Port check, SSL/TLS", "Only the host you type."],
          ["DNS lookup", "The resolver you pick: your system DNS, Cloudflare, Google or Quad9."],
          ["Connection health check", "1.1.1.1 and example.com, nothing else."],
          ["Task Manager", "Nothing. It only reads the programs running on this computer."],
          ["GitHub / Ko-fi buttons", "Open in your browser when you click them."],
        ],
      },
      {
        type: "p",
        text: "CyberDesk has no account, no analytics and no telemetry. Fonts and icons ship inside the app. Settings and reports are not written to disk. No shell commands are run: network information is read with native system calls.",
      },
    ],
  },
  {
    id: "help",
    title: "Troubleshooting",
    icon: "Lifebuoy",
    summary: "Answers to common problems.",
    blocks: [
      {
        type: "faq",
        items: [
          {
            q: "The top bar says Backend offline.",
            a: "The page is running without the CyberDesk backend, for example in a normal browser. Use the desktop app. If it happens in the desktop app, close and reopen it.",
          },
          {
            q: "A port shows filtered but I expected closed.",
            a: "Filtered means no reply arrived in time. A firewall is dropping the traffic, or the host is slow. Closed ports on your own computer can take about 2 seconds on Windows to be reported.",
          },
          {
            q: "My workplace network shows every certificate as untrusted.",
            a: "Companies that inspect HTTPS replace certificates with their own. CyberDesk only trusts public certificate authorities, so it flags this. Your browser trusts the company certificate.",
          },
          {
            q: "Reverse lookup returns a strange name like 8.8.8.8.in-addr.arpa.",
            a: "Your system DNS (often the router) answers that way. Switch the resolver to Cloudflare or Google to get the real name.",
          },
          {
            q: "The first lookup of a name that does not exist is slow.",
            a: "Windows retries failed name lookups for several seconds. The second attempt is instant.",
          },
          {
            q: "Task Manager says Needs administrator, or End task does nothing.",
            a: "Windows only lets a normal program end processes that belong to you. System-owned ones (svchost, services, Windows Defender) are refused unless CyberDesk runs as administrator: close it, then right-click CyberDesk and choose Run as administrator. A program that restarts itself right away (updaters, watchdogs) will also seem not to close.",
          },
          {
            q: "Some processes show no start time.",
            a: "Windows hides the start time and path of system-owned processes from normal programs. They are shown as system processes. Running as administrator reveals more.",
          },
          {
            q: "My settings reset when I restart.",
            a: "Yes, on purpose. CyberDesk stores nothing on disk. Theme, accent colour and the report return to defaults.",
          },
        ],
      },
    ],
  },
];
