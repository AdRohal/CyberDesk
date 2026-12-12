/**
 * Built-in knowledge of well-known programs, used to put their many processes under one name.
 * Order matters: the first rule that matches wins, so specific rules come before general ones.
 */
export interface AppRule {
  id: string;
  name: string;
  /** Name of an icon exported from shared/icons. */
  icon: string;
  /** Matches the process file name, e.g. "Discord.exe". */
  names?: RegExp[];
  /** Matches the full path of the executable. */
  paths?: RegExp[];
  /** Matches Windows service names (and display names). */
  services?: RegExp[];
  /** Helper processes (like WebView2) that belong to whichever app started them. */
  inheritFromParent?: boolean;
}

export const APP_RULES: AppRule[] = [
  // --- this app, and the web view it is built on ---
  { id: "cyberdesk", name: "CyberDesk", icon: "Shield", names: [/^cyberdesk\.exe$/i] },
  { id: "webview2", name: "Edge WebView2", icon: "Globe", names: [/^msedgewebview2\.exe$/i], inheritFromParent: true },

  // --- chat & media ---
  { id: "discord", name: "Discord", icon: "Chats", names: [/^discord(canary|ptb|development)?\.exe$/i, /^update\.exe$/i], paths: [/\\discord(canary|ptb)?\\/i] },
  { id: "spotify", name: "Spotify", icon: "Music", names: [/^spotify/i], paths: [/\\spotify\\/i] },
  { id: "teams", name: "Microsoft Teams", icon: "Chats", names: [/^(ms-?teams|teams)\.exe$/i, /^msteams/i], paths: [/\\teams\\/i] },
  { id: "slack", name: "Slack", icon: "Chats", names: [/^slack\.exe$/i], paths: [/\\slack\\/i] },
  { id: "zoom", name: "Zoom", icon: "Chats", names: [/^zoom/i, /^cpthost\.exe$/i], paths: [/\\zoom\\/i] },
  { id: "telegram", name: "Telegram", icon: "Chats", names: [/^telegram/i] },
  { id: "whatsapp", name: "WhatsApp", icon: "Chats", names: [/^whatsapp/i] },
  { id: "obs", name: "OBS Studio", icon: "Monitor", names: [/^obs(64)?\.exe$/i, /^obs-/i] },
  { id: "vlc", name: "VLC", icon: "Music", names: [/^vlc\.exe$/i] },

  // --- developer tools ---
  { id: "vscode", name: "Visual Studio Code", icon: "Code", names: [/^code(-insiders)?\.exe$/i, /^code - /i], paths: [/\\microsoft vs code( insiders)?\\/i] },
  { id: "visualstudio", name: "Visual Studio", icon: "Code", names: [/^devenv\.exe$/i, /^servicehub\./i, /^vbcscompiler\.exe$/i, /^perfwatson2\.exe$/i, /^msbuild\.exe$/i], paths: [/\\microsoft visual studio\\/i] },
  { id: "jetbrains", name: "JetBrains IDE", icon: "Code", names: [/^(idea|webstorm|pycharm|rider|clion|goland|phpstorm|datagrip|rustrover)(64)?\.exe$/i, /^fsnotifier/i], paths: [/\\jetbrains\\/i] },
  { id: "androidstudio", name: "Android Studio", icon: "Code", names: [/^studio64\.exe$/i, /^adb\.exe$/i, /^qemu-system/i], paths: [/\\android\\/i] },
  { id: "terminal", name: "Terminal & shells", icon: "Terminal", names: [/^(windowsterminal|wt|powershell|pwsh|cmd|bash|wsl|wslhost|openconsole|sh|nu)\.exe$/i] },
  { id: "git", name: "Git", icon: "Code", names: [/^git(-[\w-]+)?\.exe$/i, /^ssh(-agent)?\.exe$/i] },
  { id: "node", name: "Node.js", icon: "Code", names: [/^node\.exe$/i, /^(npm|npx|pnpm|yarn|bun|deno|esbuild)\.exe$/i], paths: [/\\nodejs\\/i] },
  { id: "python", name: "Python", icon: "Code", names: [/^pythonw?(\d[\d.]*)?\.exe$/i, /^py\.exe$/i, /^pip\d?\.exe$/i] },
  { id: "rust", name: "Rust toolchain", icon: "Code", names: [/^(cargo|rustc|rustup|rust-analyzer|clippy-driver|rustfmt)\.exe$/i] },
  { id: "postman", name: "Postman", icon: "Network", names: [/^postman/i] },
  { id: "docker", name: "Docker", icon: "Package", names: [/^(docker|com\.docker|dockerd|vpnkit)/i, /^docker desktop/i], paths: [/\\docker\\/i], services: [/^(docker|com\.docker)/i] },
  { id: "wsl", name: "WSL & virtual machines", icon: "Server", names: [/^vmmem/i, /^vmwp\.exe$/i, /^vmcompute\.exe$/i, /^vmware/i, /^virtualbox/i, /^vboxsvc/i, /^vboxheadless/i], services: [/^(lxss|wsl|vmcompute|vmms|hv|vbox|vmware)/i] },

  // --- databases ---
  { id: "postgres", name: "PostgreSQL", icon: "Database", names: [/^(postgres|postmaster|pg_ctl|pgadmin4?|pg_isready|psql)(\.exe)?$/i], paths: [/\\postgresql\\/i, /\\pgadmin/i], services: [/postgres/i, /^pgadmin/i] },
  { id: "mysql", name: "MySQL / MariaDB", icon: "Database", names: [/^(mysqld|mysql|mariadbd|mysqlworkbench|mysqld-nt)\.exe$/i, /^mariadb/i], paths: [/\\(mysql|mariadb)\\/i], services: [/^(mysql|mariadb)/i] },
  { id: "sqlserver", name: "SQL Server", icon: "Database", names: [/^(sqlservr|sqlwriter|sqlbrowser|sqlceip|sqlagent|ssms)\.exe$/i], paths: [/\\microsoft sql server\\/i], services: [/^(mssql|sqlserver|sqlagent|sqlbrowser|sqlwriter|sqltelemetry)/i] },
  { id: "mongodb", name: "MongoDB", icon: "Database", names: [/^(mongod|mongos|mongosh|mongodb-compass)(\.exe)?$/i], paths: [/\\mongodb\\/i], services: [/^mongo/i] },
  { id: "redis", name: "Redis", icon: "Database", names: [/^redis/i], services: [/^redis/i] },

  // --- browsers ---
  { id: "chrome", name: "Google Chrome", icon: "Globe", names: [/^chrome\.exe$/i, /^chromedriver/i], paths: [/\\google\\chrome\\/i] },
  { id: "edge", name: "Microsoft Edge", icon: "Globe", names: [/^msedge\.exe$/i], paths: [/\\microsoft\\edge\\/i] },
  { id: "firefox", name: "Firefox", icon: "Globe", names: [/^firefox\.exe$/i], paths: [/\\mozilla firefox\\/i] },
  { id: "brave", name: "Brave", icon: "Globe", names: [/^brave\.exe$/i], paths: [/\\bravesoftware\\/i] },
  { id: "opera", name: "Opera", icon: "Globe", names: [/^opera/i], paths: [/\\opera( gx)?\\/i] },
  { id: "vivaldi", name: "Vivaldi", icon: "Globe", names: [/^vivaldi\.exe$/i] },

  // --- games & launchers ---
  { id: "steam", name: "Steam", icon: "Gamepad", names: [/^steam/i, /^gameoverlayui/i], paths: [/\\steam\\/i], services: [/^steam/i] },
  { id: "epic", name: "Epic Games", icon: "Gamepad", names: [/^epic(games|online)/i, /^unrealcefsubprocess/i], services: [/^epic/i] },

  // --- office & cloud ---
  { id: "office", name: "Microsoft Office", icon: "FileText", names: [/^(winword|excel|powerpnt|outlook|onenote|msaccess|mspub|visio|lync)\.exe$/i], services: [/^(clicktorun|officesvc)/i] },
  { id: "onedrive", name: "OneDrive", icon: "Cloud", names: [/^onedrive/i, /^filecoauth/i, /^filesyncclient/i], services: [/^onesync/i] },
  { id: "dropbox", name: "Dropbox", icon: "Cloud", names: [/^dropbox/i] },
  { id: "notion", name: "Notion", icon: "FileText", names: [/^notion\.exe$/i] },
  { id: "obsidian", name: "Obsidian", icon: "FileText", names: [/^obsidian\.exe$/i] },
  { id: "claude", name: "Claude", icon: "Sparkles", names: [/^claude(-code)?(\.exe)?$/i] },

  // --- vendors with many background helpers ---
  { id: "nvidia", name: "NVIDIA", icon: "Cpu", names: [/^nv/i, /^nvidia/i], paths: [/\\nvidia corporation\\/i], services: [/^(nv|nvidia)/i] },
  { id: "amd", name: "AMD", icon: "Cpu", names: [/^(amd|radeon|ati)/i, /^cncmd\.exe$/i], paths: [/\\amd\\/i], services: [/^amd/i] },
  { id: "intel", name: "Intel", icon: "Cpu", names: [/^(intel|igfx|ig7icc|esrv)/i], paths: [/\\intel\\/i], services: [/^(intel|igfx|jhi_service|lms$)/i] },
  { id: "tailscale", name: "Tailscale", icon: "Network", names: [/^tailscale/i], paths: [/\\tailscale\\/i], services: [/^tailscale/i] },
  { id: "adobe", name: "Adobe", icon: "Package", names: [/^(adobe|creative cloud|ccxprocess|acrobat|acrord|cclibrary|coresync)/i], paths: [/\\adobe\\/i], services: [/^adobe/i] },
];

/** Image names that are always part of Windows itself, even when the path cannot be read. */
export const WINDOWS_NAMES = new Set([
  "system",
  "system idle process",
  "registry",
  "memory compression",
  "secure system",
  "smss.exe",
  "csrss.exe",
  "wininit.exe",
  "winlogon.exe",
  "services.exe",
  "lsass.exe",
  "lsaiso.exe",
  "svchost.exe",
  "dwm.exe",
  "explorer.exe",
  "fontdrvhost.exe",
  "sihost.exe",
  "taskhostw.exe",
  "ctfmon.exe",
  "conhost.exe",
  "dllhost.exe",
  "runtimebroker.exe",
  "searchhost.exe",
  "searchindexer.exe",
  "startmenuexperiencehost.exe",
  "textinputhost.exe",
  "shellexperiencehost.exe",
  "applicationframehost.exe",
  "securityhealthservice.exe",
  "securityhealthsystray.exe",
  "msmpeng.exe",
  "nissrv.exe",
  "spoolsv.exe",
  "audiodg.exe",
  "wmiprvse.exe",
  "taskmgr.exe",
  "backgroundtaskhost.exe",
  "smartscreen.exe",
  "wudfhost.exe",
  "dashost.exe",
  "unsecapp.exe",
  "lockapp.exe",
  "useroobebroker.exe",
  "gamebar.exe",
  "widgets.exe",
  "phoneexperiencehost.exe",
  "systemsettings.exe",
  "crossdeviceservice.exe",
]);
