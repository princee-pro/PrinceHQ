# Development environment

**Status:** Verified by P0-01 on 2026-12-10 for every item marked **Verified**; independent check by P0-02. Amended in P0-04 by ADR-0008 (R10, R12, R14).

Every command below names its shell. In PowerShell, use `curl.exe`, never the `curl` alias (ADR-0008 R10).

## 1. What is known, and how

| Item | Value | How known |
| --- | --- | --- |
| Operating system platform | Windows, 64-bit | **Verified** by P0-01 on 2026-12-10 (PowerShell: `Get-CimInstance Win32_OperatingSystem`: `OSArchitecture 64-bit`) |
| Claude desktop app | Installed and connected to the architect's chat | **Observed** by the architect on 2026-12-10. Not checked by P0-01. |
| Folders in the user profile | Configuration folders exist for Codex (`.codex`), Rust (`.cargo`, `.rustup`), Ollama, LM Studio, Supabase CLI, Netlify CLI, Gemini, Copilot and VS Code | **Observed** by the architect (folder names only). P0-01 verified that the Codex CLI and the Rust toolchain run (§2); the other folders were not re-checked. |
| Claude Code | Installed: `2.1.341 (Claude Code)`. P0-01 itself ran in Claude Code. | **Verified** by P0-01 on 2026-12-10 (PowerShell or Git Bash: `claude --version`). P0-04 saw `2.1.345` on 2026-12-11 (Git Bash), so it updates itself. |
| Windows edition | Windows 11 Home, version 10.0.26300, build 26300 | **Verified** by P0-01 on 2026-12-10 (PowerShell: `Get-ComputerInfo`) |
| Machine | HP ENVY x360 Convertible 15-cn1xxx; Intel Core i7-8565U (4 cores, 8 threads); 8 GB RAM (one 8 GB module); 256 GB Toshiba NVMe SSD (KXG50ZNV256G) | **Verified** by P0-01 on 2026-12-10 (PowerShell: `Get-CimInstance` on `Win32_ComputerSystem`, `Win32_Processor`, `Win32_PhysicalMemory`; `Get-PhysicalDisk`) |
| Upgrade | **Not done.** One 8 GB memory module and one physical disk (the SSD); no HDD present. The owner confirmed on 2026-12-10 that the laptop has not been upgraded. | **Verified** by P0-01 on 2026-12-10 (PowerShell: `Get-CimInstance Win32_PhysicalMemory`, `Get-PhysicalDisk`) |
| Docker | **Not installed** (not on PATH). WSL default version is 2, with no Linux distribution installed. Neither is used (D-04, ADR-0008 R10). | **Verified** by P0-01 on 2026-12-10 (PowerShell: `docker --version`, `wsl --status`, `wsl -l -v`) |
| Other projects | AXIIS at `D:\Axiis` | Reported earlier. PrinceHQ must not touch it. Not checked by P0-01. During P0-01 only drive C: was mounted (PowerShell: `Get-PSDrive`). |

The architect's bridge provides files, not a Windows shell. **Tool discovery therefore has to run on the laptop itself (P0-01).**

## 2. To be filled in by P0-01 (verified)

| Item | Command (shell, and the directory it runs from) | Result |
| --- | --- | --- |
| Windows edition and build | PowerShell, any directory: `Get-ComputerInfo -Property OsName,OsVersion,WindowsEditionId` | `Microsoft Windows 11 Home`, OsVersion `10.0.26300`, WindowsEditionId `Core` (build 26300), 64-bit |
| RAM, CPU | PowerShell, any directory: `Get-CimInstance Win32_ComputerSystem`, `Get-CimInstance Win32_Processor` | RAM: `TotalPhysicalMemory 8369459200` bytes (7.79 GiB visible to Windows); one 8 GB module (`BANK 2`, 2400 MHz). **Free RAM measured twice during P0-01: 0.96 GiB and 0.71 GiB** (`Win32_OperatingSystem.FreePhysicalMemory` 1008636 KB and 741068 KB, the second at 23:13 local time), with Claude Code and a read-only Codex session open. CPU: `Intel(R) Core(TM) i7-8565U CPU @ 1.80GHz`, 4 cores, 8 logical processors. Machine: `HP ENVY x360 Convertible 15-cn1xxx`. |
| Free disk per drive, and whether PrinceHQ is on the SSD | PowerShell, any directory: `Get-PSDrive -PSProvider FileSystem` | Only drive C: is present: 43.5 GiB free of 237.4 GiB (`Free 46659178496`, `Used 208209797120`). C: is on disk 0, the only physical disk: `KXG50ZNV256G TOSHIBA`, `MediaType SSD`, `BusType NVMe` (PowerShell: `Get-PhysicalDisk`, `Get-Partition`). **PrinceHQ is at `C:\Users\princ\source\repos\PrinceHQ`, on the SSD.** No HDD is attached. |
| WSL | PowerShell, any directory: `wsl --status`, `wsl -l -v` | `Default Version: 2`; "WSL1 is not supported with your current machine configuration." `wsl -l -v`: "Windows Subsystem for Linux has no installed distributions." (exit code -1). |
| Docker | PowerShell or Git Bash, any directory: `docker --version` | **Missing** (`docker: command not found`; not on PATH). |
| Git, and global identity set? | PowerShell or Git Bash, any directory: `git --version`; `git config --global user.name` | `git version 2.55.0.windows.3`. Global identity: **not set** when P0-01 started (no `C:\Users\princ\.gitconfig` existed); the owner set `user.name` and `user.email` during P0-01, and both are now set (values not recorded). Global `core.autocrlf`: not set. |
| Node.js, npm, Corepack, pnpm | PowerShell or Git Bash, any directory: `node -v`, `npm -v`, `corepack --version`, `pnpm -v` | Node `v24.20.0`; npm `11.19.0`; Corepack `0.35.0`; pnpm **missing** (`pnpm: command not found`). |
| Python, Rust | PowerShell or Git Bash, any directory: `python --version`, `rustc --version` | `Python 3.14.6`; `rustc 1.99.0 (b940084d7 2026-09-28)` |
| Claude Code | PowerShell or Git Bash, any directory: `claude --version` | `2.1.341 (Claude Code)`. P0-01 ran in this version with the model Claude Opus 5.5 (`claude-opus-5-5`). |
| Codex CLI | PowerShell or Git Bash, any directory: `codex --version` | `codex-cli 0.175.0` |
| GitHub CLI and login | PowerShell or Git Bash, any directory: `gh --version`, `gh auth status` | `gh version 2.103.3 (2026-10-26)`. Logged in to github.com (token in the system keyring; Git protocol https; token scopes `gist`, `read:org`, `repo`, `workflow`). |
| gitleaks | PowerShell or Git Bash, any directory, after installation: `gitleaks version` | P0-01 recorded **missing** on 2026-12-10. P0-04 installed **8.30.1** for the user on 2026-12-11 (ADR-0008 R14). Shells started before installation lack it on PATH. The guard runs the optional gitleaks scan when gitleaks is on PATH and always runs its built-in patterns (ADR-0009 C11). |
| PostgreSQL client | PowerShell or Git Bash, any directory: `psql --version` | **Missing** (`psql: command not found`). |
| Network to the package registry | Git Bash, any directory: `curl -sI https://registry.npmjs.org`. PowerShell, any directory: `curl.exe -sI https://registry.npmjs.org` (never the `curl` alias) | `HTTP/1.1 200 OK` (P0-01 did not record which shell it used) |

## 3. Choices that depend on these findings
- **Native Windows or WSL2 for agents** (decision D-04). Natively, Codex has an elevated sandbox, while Claude Code has no operating-system sandbox and relies on permission rules. In WSL2 both have Linux sandboxing, but the files should then live in the Linux filesystem for speed, which splits the workspace. **Decided** (ADR-0008 R10, R14): development runs natively on Windows with Node 24; no WSL, no Docker. Adapter builds and browser test runs move to Linux CI later.
- **Local database** for development: a Neon development branch (no local memory use), capped at 0.5 CU. If the Neon project passes 70 CU-hours in a month, development moves to a local PostgreSQL (ADR-0008 R6). Docker is not used (D-04).
- **Concurrency (ADR-0008 R12):** at most one agent runs installs, builds, development servers or test suites at a time. A second agent may run alongside for reviews, documentation, and zero-dependency tools and their tests.

## 4. Running locally
Not applicable yet: no application exists. This section is written in T2.
