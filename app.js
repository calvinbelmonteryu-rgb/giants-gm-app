// ============================================================
// NY GIANTS GM APP - MAIN APPLICATION LOGIC
// ============================================================

(function () {
    "use strict";

    // ---- STATE ----
    let roster = JSON.parse(JSON.stringify(INITIAL_ROSTER));
    let freeAgents = JSON.parse(JSON.stringify(INITIAL_FREE_AGENTS));
    let draftProspects = JSON.parse(JSON.stringify(DRAFT_PROSPECTS));
    let draftPicks = JSON.parse(JSON.stringify(GIANTS_DRAFT_PICKS));
    let transactions = [];
    let currentTab = "roster";
    let deadMoney = typeof DEAD_MONEY !== 'undefined' ? DEAD_MONEY : 0; // mutable dead money tracker

    // Draft simulation state
    let draftPhase = "scouting"; // "scouting" | "simming" | "giants-pick" | "complete"
    let draftHistory = [];
    let currentOverallPick = 1;
    // currentGiantsPickIndex not needed — always use first unused pick
    let simTimerId = null;
    let simPicksRemaining = 0;
    let simSpeed = 350; // ms per pick: 600=slow, 350=normal, 150=fast, 50=turbo
    let simTickFn = null; // stored tick callback for speed changes
    let rosterView = "list"; // "list" | "depth"
    let compareSlots = []; // up to 2 player names for comparison
    let lastSeenTxCount = 0; // tracks last viewed transaction count

    // Undo stack — stores snapshots before each state mutation
    let undoStack = [];
    const MAX_UNDO = 15;

    function snapshotState() {
        return JSON.stringify({
            roster, freeAgents, draftProspects, draftPicks,
            transactions, deadMoney,
            draftPhase, draftHistory, currentOverallPick,
        });
    }

    function pushUndo() {
        undoStack.push(snapshotState());
        if (undoStack.length > MAX_UNDO) undoStack.shift();
    }

    function undoLastTransaction() {
        if (undoStack.length === 0) {
            showToast("Nothing to undo.", "error");
            return;
        }
        const snapshot = JSON.parse(undoStack.pop());
        roster = snapshot.roster;
        freeAgents = snapshot.freeAgents;
        draftProspects = snapshot.draftProspects;
        draftPicks = snapshot.draftPicks;
        transactions = snapshot.transactions;
        deadMoney = snapshot.deadMoney;
        draftPhase = snapshot.draftPhase || "scouting";
        draftHistory = snapshot.draftHistory || [];
        currentOverallPick = snapshot.currentOverallPick || 1;
        saveGame();
        renderCurrentTab();
        showToast("Last action undone.", "info");
    }

    // ---- SAVE / LOAD (LocalStorage) ----
    const SAVE_KEY = "giants-gm-save";

    function saveGame() {
        const state = {
            roster, freeAgents, draftProspects, draftPicks,
            transactions, deadMoney,
            draftPhase, draftHistory, currentOverallPick,
            undoStack,
        };
        try {
            localStorage.setItem(SAVE_KEY, JSON.stringify(state));
            showSaveIndicator();
        } catch (e) { /* quota exceeded — silently fail */ }
    }

    function loadGame() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw) return false;
            const s = JSON.parse(raw);
            roster = s.roster;
            freeAgents = s.freeAgents;
            draftProspects = s.draftProspects;
            draftPicks = s.draftPicks;
            transactions = s.transactions;
            deadMoney = s.deadMoney;
            draftPhase = s.draftPhase || "scouting";
            draftHistory = s.draftHistory || [];
            currentOverallPick = s.currentOverallPick || 1;
            undoStack = s.undoStack || [];
            // If saved mid-sim, go to giants-pick or scouting instead
            if (draftPhase === "simming") draftPhase = "giants-pick";
            return true;
        } catch (e) {
            return false;
        }
    }

    function resetGame() {
        localStorage.removeItem(SAVE_KEY);
        roster = JSON.parse(JSON.stringify(INITIAL_ROSTER));
        freeAgents = JSON.parse(JSON.stringify(INITIAL_FREE_AGENTS));
        draftProspects = JSON.parse(JSON.stringify(DRAFT_PROSPECTS));
        draftPicks = JSON.parse(JSON.stringify(GIANTS_DRAFT_PICKS));
        transactions = [];
        deadMoney = typeof DEAD_MONEY !== 'undefined' ? DEAD_MONEY : 0;
        draftPhase = "scouting";
        draftHistory = [];
        currentOverallPick = 1;
        simPicksRemaining = 0;
        undoStack = [];
        if (simTimerId) { clearInterval(simTimerId); simTimerId = null; }
        renderCurrentTab();
        showToast("Game reset to default state.", "info");
    }

    // Load saved state if available
    loadGame();

    // ---- HELPERS ----
    function formatMoney(n) {
        if (n >= 1000000) return "$" + (n / 1000000).toFixed(1) + "M";
        if (n >= 1000) return "$" + (n / 1000).toFixed(0) + "K";
        return "$" + n.toLocaleString();
    }

    function formatMoneyFull(n) {
        return "$" + n.toLocaleString();
    }

    function getOvrClass(ovr) {
        if (ovr >= 88) return "ovr-elite";
        if (ovr >= 80) return "ovr-great";
        if (ovr >= 73) return "ovr-good";
        if (ovr >= 66) return "ovr-average";
        return "ovr-below";
    }

    function getCapUsed() {
        return roster.reduce((sum, p) => sum + p.capHit, 0) + deadMoney;
    }

    function getCapSpace() {
        return SALARY_CAP - getCapUsed();
    }

    function esc(name) {
        return name.replace(/'/g, "\\'");
    }

    function highlight(text) {
        const search = document.getElementById("search-input").value.trim();
        if (!search) return text;
        const regex = new RegExp(`(${search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        return text.replace(regex, '<mark class="search-highlight">$1</mark>');
    }

    function isExpiring(playerName) {
        return typeof EXPIRING_CONTRACTS_2026 !== 'undefined' && EXPIRING_CONTRACTS_2026.includes(playerName);
    }

    function isTradeable(playerName) {
        return typeof TRADE_VALUES !== 'undefined' && TRADE_VALUES.hasOwnProperty(playerName);
    }

    function getTradeValue(playerName) {
        return TRADE_VALUES[playerName] || null;
    }

    function showSaveIndicator() {
        const existing = document.querySelector(".save-indicator");
        if (existing) existing.remove();
        const el = document.createElement("div");
        el.className = "save-indicator";
        el.textContent = "Saved";
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1500);
    }

    function showToast(message, type = "success") {
        const existing = document.querySelector(".toast");
        if (existing) existing.remove();
        const toast = document.createElement("div");
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    function addTransaction(type, text, money) {
        transactions.unshift({
            type,
            text,
            money,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            capSpaceAfter: getCapSpace(),
        });
        updateTxBadge();
    }

    function updateTxBadge() {
        const txBtn = document.querySelector('[data-tab="transactions"]');
        if (!txBtn) return;
        const unseen = transactions.length - lastSeenTxCount;
        const existing = txBtn.querySelector(".tx-badge");
        if (unseen > 0 && currentTab !== "transactions") {
            if (existing) {
                existing.textContent = unseen;
            } else {
                const badge = document.createElement("span");
                badge.className = "tx-badge";
                badge.textContent = unseen;
                txBtn.appendChild(badge);
            }
        } else if (existing) {
            existing.remove();
        }
    }

    // ---- UPDATE CAP DISPLAY ----
    function updateCapDisplay() {
        const used = getCapUsed();
        const space = getCapSpace();
        document.getElementById("cap-used").textContent = formatMoney(used);
        document.getElementById("cap-space").textContent = formatMoney(space);
        document.getElementById("cap-space").style.color = space >= 0 ? "var(--green)" : "var(--red)";
        document.getElementById("roster-count").textContent = roster.length + " players";
        document.getElementById("roster-count").style.color = "";
        const deadEl = document.getElementById("dead-money");
        if (deadEl) {
            deadEl.textContent = formatMoney(deadMoney);
        }

        // Cap warning banner
        let existingWarning = document.querySelector(".cap-warning-banner");
        if (space < 0) {
            if (!existingWarning) {
                existingWarning = document.createElement("div");
                existingWarning.className = "cap-warning-banner";
                const topBar = document.querySelector(".top-bar");
                topBar.insertAdjacentElement("afterend", existingWarning);
            }
            existingWarning.innerHTML = `⚠️ OVER THE CAP by <strong>${formatMoney(Math.abs(space))}</strong> — Must free up space before the season`;
            existingWarning.classList.remove("hidden");
        } else if (existingWarning) {
            existingWarning.classList.add("hidden");
        }
    }

    // ---- FILTER & SORT ----
    function getFiltered(players) {
        const search = document.getElementById("search-input").value.toLowerCase().trim();
        const posFilter = document.getElementById("position-filter").value;
        const sort = document.getElementById("sort-select").value;

        let filtered = players.filter((p) => {
            const matchSearch = !search || p.name.toLowerCase().includes(search) ||
                p.pos.toLowerCase().includes(search) ||
                (p.college && p.college.toLowerCase().includes(search)) ||
                (p.prevTeam && p.prevTeam.toLowerCase().includes(search));
            const matchPos = posFilter === "ALL" || p.pos === posFilter;
            return matchSearch && matchPos;
        });

        const salary = (p) => p.capHit || p.predictedAAV || p.rookieContract?.aav || 0;
        switch (sort) {
            case "salary-desc": filtered.sort((a, b) => salary(b) - salary(a)); break;
            case "salary-asc": filtered.sort((a, b) => salary(a) - salary(b)); break;
            case "ovr-desc": filtered.sort((a, b) => b.ovr - a.ovr); break;
            case "ovr-asc": filtered.sort((a, b) => a.ovr - b.ovr); break;
            case "name-asc": filtered.sort((a, b) => a.name.localeCompare(b.name)); break;
            case "position": filtered.sort((a, b) => a.pos.localeCompare(b.pos) || salary(b) - salary(a)); break;
            case "age-asc": filtered.sort((a, b) => a.age - b.age); break;
        }
        return filtered;
    }

    // ---- RENDER ROSTER ----
    function renderRoster() {
        const listEl = document.getElementById("roster-list");
        const depthEl = document.getElementById("depth-chart");

        if (rosterView === "depth") {
            listEl.classList.add("hidden");
            depthEl.classList.remove("hidden");
            renderDepthChart();
            return;
        }

        listEl.classList.remove("hidden");
        depthEl.classList.add("hidden");

        const filtered = getFiltered(roster);

        // Position summary strip
        const posCounts = {};
        roster.forEach(p => { posCounts[p.pos] = (posCounts[p.pos] || 0) + 1; });
        const posOrder = ["QB","RB","WR","TE","OL","EDGE","DL","LB","CB","S","K","P","LS"];
        const posSummary = `<div class="pos-summary-strip">${posOrder.map(pos => {
            const count = posCounts[pos] || 0;
            if (count === 0) return '';
            return `<span class="pos-chip pos-chip-${pos}">${pos} <strong>${count}</strong></span>`;
        }).join("")}</div>`;

        if (filtered.length === 0) {
            listEl.innerHTML = posSummary + '<div class="empty-state">No players match your search.</div>';
            return;
        }

        listEl.innerHTML = posSummary + filtered.map((p) => `
            <div class="player-card" onclick="window.app.openPlayerModal('roster', '${esc(p.name)}')">
                <div class="player-ovr ${getOvrClass(p.ovr)}">${p.ovr}</div>
                <div class="player-info">
                    <div class="player-name-row">
                        <span class="player-name">${highlight(p.name)}</span>
                        <span class="player-pos pos-${p.pos}">${p.pos}</span>
                        ${isExpiring(p.name) ? '<span class="expiring-badge">⏳ EXPIRING</span>' : ''}
                        ${isTradeable(p.name) ? '<span class="trade-badge">🔄 TRADEABLE</span>' : ''}
                    </div>
                    <div class="player-details">
                        <span class="player-detail">Age: ${p.age}</span>
                        <span class="player-detail">${p.yearsLeft}yr${p.yearsLeft > 1 ? "s" : ""} left</span>
                        <span class="player-detail">Dead: ${formatMoney(p.deadCap)}</span>
                    </div>
                    ${p.note ? '<div class="fa-description">' + p.note + '</div>' : ''}
                </div>
                <div class="player-salary">
                    <div class="salary-amount">${formatMoney(p.capHit)}</div>
                    <div class="salary-label">Cap Hit</div>
                </div>
            </div>
        `).join("");
    }

    function renderDepthChart() {
        const container = document.getElementById("depth-chart");

        // NFL depth chart positions with starter counts
        const depthPositions = [
            { group: "Offense", positions: [
                { pos: "QB", label: "Quarterback", starters: 1 },
                { pos: "RB", label: "Running Back", starters: 1 },
                { pos: "WR", label: "Wide Receiver", starters: 3 },
                { pos: "TE", label: "Tight End", starters: 1 },
                { pos: "OL", label: "Offensive Line", starters: 5 },
            ]},
            { group: "Defense", positions: [
                { pos: "EDGE", label: "Edge Rusher", starters: 2 },
                { pos: "DL", label: "Defensive Line", starters: 2 },
                { pos: "LB", label: "Linebacker", starters: 2 },
                { pos: "CB", label: "Cornerback", starters: 2 },
                { pos: "S", label: "Safety", starters: 2 },
            ]},
            { group: "Special Teams", positions: [
                { pos: "K", label: "Kicker", starters: 1 },
                { pos: "P", label: "Punter", starters: 1 },
                { pos: "LS", label: "Long Snapper", starters: 1 },
            ]},
        ];

        let html = '';
        depthPositions.forEach(group => {
            html += `<div class="dc-group"><div class="dc-group-title">${group.group}</div>`;
            group.positions.forEach(info => {
                const players = roster.filter(p => p.pos === info.pos).sort((a, b) => b.ovr - a.ovr);
                const starters = players.slice(0, info.starters);
                const backups = players.slice(info.starters);

                html += `<div class="dc-position">
                    <div class="dc-pos-header">
                        <span class="dc-pos-label">${info.label}</span>
                        <span class="dc-pos-count">${players.length} player${players.length !== 1 ? 's' : ''}</span>
                    </div>
                    <div class="dc-row">`;

                if (starters.length === 0) {
                    html += `<div class="dc-slot dc-empty">EMPTY</div>`;
                } else {
                    starters.forEach(p => {
                        html += `<div class="dc-slot dc-starter" onclick="window.app.openPlayerModal('roster', '${esc(p.name)}')">
                            <span class="player-ovr ${getOvrClass(p.ovr)}" style="width:28px;height:28px;font-size:11px;">${p.ovr}</span>
                            <div class="dc-player-info">
                                <span class="dc-player-name">${p.name}</span>
                                <span class="dc-player-cap">${formatMoney(p.capHit)}</span>
                            </div>
                            <span class="dc-starter-badge">STARTER</span>
                        </div>`;
                    });
                }

                backups.forEach(p => {
                    html += `<div class="dc-slot dc-backup" onclick="window.app.openPlayerModal('roster', '${esc(p.name)}')">
                        <span class="player-ovr ${getOvrClass(p.ovr)}" style="width:24px;height:24px;font-size:10px;">${p.ovr}</span>
                        <div class="dc-player-info">
                            <span class="dc-player-name">${p.name}</span>
                            <span class="dc-player-cap">${formatMoney(p.capHit)}</span>
                        </div>
                    </div>`;
                });

                html += `</div></div>`;
            });
            html += `</div>`;
        });

        container.innerHTML = html;
    }

    // ---- RENDER FREE AGENTS ----
    function getFaTier(ovr) {
        if (ovr >= 88) return { label: "ELITE", cls: "tier-elite" };
        if (ovr >= 80) return { label: "STARTER", cls: "tier-starter" };
        if (ovr >= 73) return { label: "QUALITY DEPTH", cls: "tier-depth" };
        return { label: "ROTATIONAL", cls: "tier-rotational" };
    }

    function renderFaCard(p) {
        return `
            <div class="player-card" onclick="window.app.openPlayerModal('fa', '${esc(p.name)}')">
                <div class="player-ovr ${getOvrClass(p.ovr)}">${p.ovr}</div>
                <div class="player-info">
                    <div class="player-name-row">
                        <span class="player-name">${highlight(p.name)}</span>
                        <span class="player-pos pos-${p.pos}">${p.pos}</span>
                    </div>
                    <div class="player-details">
                        <span class="player-detail">Age: ${p.age}</span>
                        <span class="player-detail">From: ${p.prevTeam}</span>
                        <span class="player-detail">${p.predictedYears}yr deal</span>
                    </div>
                    <div class="fa-description">${p.description}</div>
                </div>
                <div class="player-salary">
                    <div class="salary-amount">${formatMoney(p.predictedAAV)}</div>
                    <div class="salary-label">Pred. AAV</div>
                </div>
            </div>`;
    }

    function renderFreeAgents() {
        const list = document.getElementById("fa-list");
        const filtered = getFiltered(freeAgents);

        // FA market summary
        const faCounts = {};
        freeAgents.forEach(p => { faCounts[p.pos] = (faCounts[p.pos] || 0) + 1; });
        const faPositions = ["QB","RB","WR","TE","OL","EDGE","DL","LB","CB","S"];
        const signedCount = INITIAL_FREE_AGENTS.length - freeAgents.length;
        const marketSummary = `<div class="fa-market-summary">
            <div class="fa-market-header">
                <span class="fa-market-title">FA Market: ${freeAgents.length} available</span>
                ${signedCount > 0 ? `<span class="fa-signed-count">${signedCount} signed</span>` : ''}
            </div>
            <div class="fa-market-positions">${faPositions.map(pos => {
                const count = faCounts[pos] || 0;
                return `<span class="fa-market-pos ${count === 0 ? 'fa-market-empty' : ''}">${pos} <strong>${count}</strong></span>`;
            }).join("")}</div>
        </div>`;

        if (filtered.length === 0) {
            list.innerHTML = marketSummary + '<div class="empty-state">No free agents match your search.</div>';
            return;
        }

        // Group by tier
        const tiers = [
            { min: 88, label: "ELITE FREE AGENTS", cls: "tier-elite" },
            { min: 80, label: "QUALITY STARTERS", cls: "tier-starter" },
            { min: 73, label: "SOLID DEPTH", cls: "tier-depth" },
            { min: 0,  label: "ROTATIONAL / DEVELOPMENTAL", cls: "tier-rotational" },
        ];

        let html = '';
        let hasContent = false;
        tiers.forEach(tier => {
            const players = filtered.filter(p => {
                const t = getFaTier(p.ovr);
                return t.cls === tier.cls;
            });
            if (players.length === 0) return;
            hasContent = true;
            html += `<div class="fa-tier-header ${tier.cls}">
                <span class="fa-tier-label">${tier.label}</span>
                <span class="fa-tier-count">${players.length} player${players.length !== 1 ? 's' : ''}</span>
            </div>`;
            html += players.map(renderFaCard).join("");
        });

        const content = hasContent ? html : filtered.map(renderFaCard).join("");
        list.innerHTML = marketSummary + content;
    }

    // ---- DRAFT SIMULATION HELPERS ----
    function getTeamForPick(overallPick) {
        // Map overall pick to a team (round-robin through 32 teams, skipping NYG)
        const nonGiantsTeams = DRAFT_ORDER_TEAMS.filter(t => t.abbr !== "NYG");
        const idx = (overallPick - 1) % nonGiantsTeams.length;
        return nonGiantsTeams[idx];
    }

    function selectBestAvailable(prospects) {
        if (prospects.length === 0) return null;
        const sorted = [...prospects].sort((a, b) => b.ovr - a.ovr);
        const candidates = sorted.slice(0, Math.min(3, sorted.length));
        const weights = [0.6, 0.3, 0.1];
        const roll = Math.random();
        let cumulative = 0;
        for (let i = 0; i < candidates.length; i++) {
            cumulative += weights[i] || 0;
            if (roll < cumulative) return candidates[i];
        }
        return candidates[0];
    }

    function getAiPickCount(giantsOverall) {
        const map = { 5: 4, 37: 10, 105: 10, 143: 5, 184: 5, 190: 2, 191: 1 };
        if (map[giantsOverall] !== undefined) return map[giantsOverall];
        // For trade-acquired picks, estimate based on gap
        const sortedPicks = [...draftPicks].filter(p => !p.used).sort((a, b) => a.overall - b.overall);
        const idx = sortedPicks.findIndex(p => p.overall === giantsOverall);
        const prev = idx > 0 ? sortedPicks[idx - 1].overall : 0;
        const gap = giantsOverall - prev - 1;
        if (gap <= 1) return 0;
        if (gap <= 5) return Math.min(gap, draftProspects.length);
        return Math.min(Math.round(gap * 0.15) + 1, draftProspects.length);
    }

    function filterDraftProspects() {
        const search = document.getElementById("search-input").value.toLowerCase().trim();
        const posFilter = document.getElementById("position-filter").value;
        return draftProspects.filter((p) => {
            const matchSearch = !search || p.name.toLowerCase().includes(search) ||
                p.pos.toLowerCase().includes(search) ||
                p.college.toLowerCase().includes(search);
            const matchPos = posFilter === "ALL" || p.pos === posFilter;
            return matchSearch && matchPos;
        });
    }

    function renderProspectsByRound(prospects, showDraftBtn, needPositions = []) {
        const rounds = {};
        prospects.forEach((p) => {
            const r = p.projRound;
            if (!rounds[r]) rounds[r] = [];
            rounds[r].push(p);
        });

        let html = "";
        Object.keys(rounds).sort((a, b) => a - b).forEach((round) => {
            html += `<div class="draft-round-header">Round ${round} Prospects</div>`;
            rounds[round].forEach((p) => {
                const isNeed = showDraftBtn && needPositions.includes(p.pos);
                html += `
                    <div class="draft-card${isNeed ? ' is-need' : ''}" onclick="window.app.openProspectModal('${esc(p.name)}')">
                        <div class="player-ovr ${getOvrClass(p.ovr)}">${p.ovr}</div>
                        <div class="player-info">
                            <div class="player-name-row">
                                <span class="player-name">${highlight(p.name)}</span>
                                <span class="player-pos pos-${p.pos}">${p.pos}</span>
                                ${isNeed ? '<span class="need-badge">NEED</span>' : ''}
                            </div>
                            <div class="prospect-college">${p.college} • Age: ${p.age}</div>
                            <div class="fa-description">${p.description}</div>
                        </div>
                        <div style="text-align:right;flex-shrink:0;">
                            <div style="font-size:11px;color:var(--text-muted);margin-bottom:4px;">
                                ${formatMoney(p.rookieContract.total)} / ${p.rookieContract.years}yr
                            </div>
                            ${showDraftBtn ? `<button class="draft-btn" onclick="event.stopPropagation(); window.app.draftPlayerInSim('${esc(p.name)}')">Draft</button>` : ''}
                        </div>
                    </div>`;
            });
        });
        return html;
    }

    function getPickGrade(ovr, round) {
        const expected = { 1: 82, 2: 76, 3: 72, 4: 69, 5: 66, 6: 63, 7: 60 };
        const exp = expected[round] || 60;
        const diff = ovr - exp;
        if (diff >= 6)  return { grade: 'A+', color: 'var(--elite)' };
        if (diff >= 3)  return { grade: 'A',  color: 'var(--elite)' };
        if (diff >= 0)  return { grade: 'B+', color: '#5ba3f5' };
        if (diff >= -3) return { grade: 'B',  color: '#5ba3f5' };
        if (diff >= -6) return { grade: 'C',  color: 'var(--purple)' };
        return { grade: 'D', color: 'var(--yellow)' };
    }

    function renderDraftHistoryList() {
        if (draftHistory.length === 0) {
            return '<div class="draft-history-section"><div class="draft-history-title">Draft Results</div><div class="draft-history-empty">Picks will appear here as the draft progresses...</div></div>';
        }
        let html = '<div class="draft-history-section"><div class="draft-history-title">Draft Results</div><div class="draft-history-list">';
        let lastRound = null;
        // Show newest picks first
        [...draftHistory].reverse().forEach((entry) => {
            const round = entry.round || Math.ceil(entry.overall / 32);
            if (round !== lastRound) {
                html += `<div class="dh-round-separator">— Round ${round} —</div>`;
                lastRound = round;
            }
            const isG = entry.isGiants;
            html += `<div class="draft-history-item ${isG ? "giants" : ""}">
                <span class="dh-pick">#${entry.overall}</span>
                <span class="dh-team">${isG ? "NYG" : entry.team.abbr}</span>
                <span class="dh-player">${entry.player.name}</span>
                <span class="player-pos pos-${entry.player.pos}" style="font-size:10px;">${entry.player.pos}</span>
                <span class="dh-college">${entry.player.college}</span>
            </div>`;
        });
        html += '</div></div>';
        return html;
    }

    // ---- RENDER DRAFT (PHASE ROUTER) ----
    function renderDraft() {
        // Always render pick badges
        const summary = document.getElementById("draft-picks-summary");
        summary.innerHTML = draftPicks.map((pick) => `
            <span class="draft-pick-badge ${pick.used ? "used" : ""} ${pick.acquired ? "acquired" : ""}">
                Rd ${pick.round} • #${pick.overall}${pick.used ? " ✓" : ""}${pick.acquired ? " 🔄" : ""}
            </span>
        `).join("");

        switch (draftPhase) {
            case "scouting": renderScoutingPhase(); break;
            case "simming": renderSimmingPhase(); break;
            case "giants-pick": renderGiantsPickPhase(); break;
            case "complete": renderDraftComplete(); break;
        }
    }

    // ---- SCOUTING PHASE ----
    function renderScoutingPhase() {
        const controls = document.getElementById("draft-controls");

        // Pick value reference for Giants' picks (simplified trade value chart)
        const pickValues = { 5: 1700, 37: 530, 105: 112, 143: 60, 184: 19, 190: 16, 191: 15 };
        const totalValue = draftPicks.filter(p => !p.used).reduce((s, p) => s + (pickValues[p.overall] || Math.max(1, 300 - p.overall * 3)), 0);

        const pickValueHtml = draftPicks.map(pick => {
            const val = pickValues[pick.overall] || Math.max(1, Math.round(300 - pick.overall * 3));
            return `<div class="pick-value-item ${pick.used ? 'used' : ''}">
                <div class="pv-round">Rd ${pick.round}</div>
                <div class="pv-overall">#${pick.overall}</div>
                <div class="pv-bar-wrap"><div class="pv-bar" style="width:${Math.min(100, val / 17)}%"></div></div>
                <div class="pv-val">${val.toLocaleString()}</div>
                ${pick.used ? '<div class="pv-used">USED</div>' : ''}
            </div>`;
        }).join("");

        controls.innerHTML = `
            <div class="start-draft-area">
                <button class="start-draft-btn" onclick="window.app.startDraft()">
                    START DRAFT
                </button>
                <p class="start-draft-hint">Scout the board, then start the draft simulation</p>
            </div>
            <div class="pick-value-panel">
                <div class="pv-title">Your Draft Capital <span class="pv-total">${totalValue.toLocaleString()} pts total</span></div>
                ${pickValueHtml}
            </div>`;

        const board = document.getElementById("draft-board");
        const filtered = filterDraftProspects();
        if (filtered.length === 0) {
            board.innerHTML = '<div class="empty-state">No prospects match your search.</div>';
            return;
        }
        board.innerHTML = renderProspectsByRound(filtered, false);
    }

    // ---- START DRAFT ----
    function startDraft() {
        draftPhase = "simming";
        draftHistory = [];
        currentOverallPick = 1;
        simulateOtherTeamPicks();
    }

    // ---- SIMMING PHASE ----
    function renderSimmingPhase() {
        const controls = document.getElementById("draft-controls");
        const board = document.getElementById("draft-board");

        controls.innerHTML = `
            <div class="sim-controls">
                <button class="skip-btn" onclick="window.app.skipToGiantsPick()">SKIP TO GIANTS PICK &gt;&gt;</button>
                <div class="speed-controls">
                    <span class="speed-label">Speed:</span>
                    <button class="speed-btn ${simSpeed===600?'active':''}" data-speed="600" onclick="window.app.setSimSpeed(600)">Slow</button>
                    <button class="speed-btn ${simSpeed===350?'active':''}" data-speed="350" onclick="window.app.setSimSpeed(350)">Normal</button>
                    <button class="speed-btn ${simSpeed===150?'active':''}" data-speed="150" onclick="window.app.setSimSpeed(150)">Fast</button>
                    <button class="speed-btn ${simSpeed===50?'active':''}" data-speed="50" onclick="window.app.setSimSpeed(50)">Turbo</button>
                </div>
            </div>`;

        board.innerHTML = `
            <div class="ticker-area">
                <div class="ticker-label">OTHER TEAMS PICKING...</div>
                <div class="draft-ticker-card" id="draft-ticker-card"></div>
            </div>
            <div id="draft-history-wrapper">${renderDraftHistoryList()}</div>`;
    }

    function setSimSpeed(ms) {
        simSpeed = ms;
        if (simTimerId && simTickFn) {
            clearInterval(simTimerId);
            simTimerId = setInterval(simTickFn, ms);
        }
        document.querySelectorAll('.speed-btn').forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.speed) === ms);
        });
    }

    function simulateOtherTeamPicks() {
        const availablePicks = draftPicks.filter(p => !p.used);
        const nextGiantsPick = availablePicks[0];

        if (!nextGiantsPick) {
            draftPhase = "complete";
            renderDraft();
            return;
        }

        const numAiPicks = getAiPickCount(nextGiantsPick.overall);
        simPicksRemaining = Math.min(numAiPicks, draftProspects.length);

        if (simPicksRemaining === 0) {
            currentOverallPick = nextGiantsPick.overall;
            draftPhase = "giants-pick";
            renderDraft();
            return;
        }

        draftPhase = "simming";
        renderDraft();

        simTickFn = () => {
            if (simPicksRemaining <= 0 || draftProspects.length === 0) {
                clearInterval(simTimerId);
                simTimerId = null;
                simTickFn = null;
                currentOverallPick = nextGiantsPick.overall;
                draftPhase = "giants-pick";
                renderDraft();
                return;
            }

            const picked = selectBestAvailable(draftProspects);
            if (!picked) {
                clearInterval(simTimerId);
                simTimerId = null;
                simTickFn = null;
                currentOverallPick = nextGiantsPick.overall;
                draftPhase = "giants-pick";
                renderDraft();
                return;
            }

            draftProspects = draftProspects.filter(p => p.name !== picked.name);
            const team = getTeamForPick(currentOverallPick);

            draftHistory.push({
                overall: currentOverallPick,
                team: team,
                player: picked,
                isGiants: false,
            });

            currentOverallPick++;
            simPicksRemaining--;

            // Update ticker card
            const ticker = document.getElementById("draft-ticker-card");
            if (ticker) {
                ticker.innerHTML = `
                    <div class="ticker-pick-num">PICK #${draftHistory[draftHistory.length - 1].overall}</div>
                    <div class="ticker-team-name">${team.name}</div>
                    <div class="ticker-player-row">
                        <span class="player-ovr ${getOvrClass(picked.ovr)}" style="width:32px;height:32px;font-size:14px;">${picked.ovr}</span>
                        <span class="ticker-player-name">${picked.name}</span>
                        <span class="player-pos pos-${picked.pos}" style="font-size:10px;">${picked.pos}</span>
                        <span class="ticker-college">${picked.college}</span>
                    </div>`;
                ticker.classList.remove("ticker-enter");
                void ticker.offsetWidth; // trigger reflow
                ticker.classList.add("ticker-enter");
            }

            // Update history list via stable wrapper — no outerHTML fragility
            const histWrapper = document.getElementById("draft-history-wrapper");
            if (histWrapper) {
                histWrapper.innerHTML = renderDraftHistoryList();
            }
        };

        simTimerId = setInterval(simTickFn, simSpeed);
    }

    function skipToGiantsPick() {
        if (simTimerId) {
            clearInterval(simTimerId);
            simTimerId = null;
        }

        const availablePicks = draftPicks.filter(p => !p.used);
        const nextGiantsPick = availablePicks[0];
        if (!nextGiantsPick) {
            draftPhase = "complete";
            renderDraft();
            return;
        }

        // Instantly resolve remaining AI picks
        while (simPicksRemaining > 0 && draftProspects.length > 0) {
            const picked = selectBestAvailable(draftProspects);
            if (!picked) break;
            draftProspects = draftProspects.filter(p => p.name !== picked.name);
            const team = getTeamForPick(currentOverallPick);
            draftHistory.push({ overall: currentOverallPick, team, player: picked, isGiants: false });
            currentOverallPick++;
            simPicksRemaining--;
        }

        currentOverallPick = nextGiantsPick.overall;
        draftPhase = "giants-pick";
        renderDraft();
    }

    // ---- GIANTS PICK PHASE ----
    function renderGiantsPickPhase() {
        const controls = document.getElementById("draft-controls");
        const board = document.getElementById("draft-board");
        const availablePicks = draftPicks.filter(p => !p.used);
        const giantsPick = availablePicks[0];

        if (!giantsPick) {
            draftPhase = "complete";
            renderDraft();
            return;
        }

        // Find top needs
        const idealCounts = { QB:2, RB:3, WR:5, TE:2, OL:8, EDGE:4, DL:4, LB:3, CB:5, S:4 };
        const needPositions = Object.entries(idealCounts)
            .filter(([pos, ideal]) => roster.filter(p => p.pos === pos).length < ideal)
            .sort((a, b) => {
                const countA = roster.filter(p => p.pos === a[0]).length;
                const countB = roster.filter(p => p.pos === b[0]).length;
                return (countA / a[1]) - (countB / b[1]);
            })
            .slice(0, 3)
            .map(([pos]) => pos);

        // Best available prospect
        const bestAvail = [...draftProspects].sort((a, b) => b.ovr - a.ovr)[0];
        const bestNeedPlayer = [...draftProspects]
            .filter(p => needPositions.includes(p.pos))
            .sort((a, b) => b.ovr - a.ovr)[0];

        controls.innerHTML = `
            <div class="on-the-clock">
                <div class="otc-label">ON THE CLOCK</div>
                <div class="otc-team">NEW YORK GIANTS</div>
                <div class="otc-pick">Round ${giantsPick.round}, Pick #${giantsPick.overall}</div>
            </div>
            <div class="draft-intel">
                ${bestAvail ? `<div class="intel-item">
                    <span class="intel-label">BEST AVAILABLE</span>
                    <span class="intel-player"><span class="player-ovr ${getOvrClass(bestAvail.ovr)}" style="width:22px;height:22px;font-size:10px;">${bestAvail.ovr}</span> ${bestAvail.name} (${bestAvail.pos})</span>
                </div>` : ''}
                ${bestNeedPlayer && needPositions.length > 0 ? `<div class="intel-item">
                    <span class="intel-label">TOP NEED: ${needPositions.join(', ')}</span>
                    <span class="intel-player"><span class="player-ovr ${getOvrClass(bestNeedPlayer.ovr)}" style="width:22px;height:22px;font-size:10px;">${bestNeedPlayer.ovr}</span> ${bestNeedPlayer.name} (${bestNeedPlayer.pos})</span>
                </div>` : ''}
            </div>`;

        const filtered = filterDraftProspects();
        if (filtered.length === 0) {
            board.innerHTML = '<div class="empty-state">No prospects available.</div><div id="draft-history-wrapper">' + renderDraftHistoryList() + '</div>';
            return;
        }

        board.innerHTML = renderProspectsByRound(filtered, true, needPositions) + '<div id="draft-history-wrapper">' + renderDraftHistoryList() + '</div>';
    }

    // ---- DRAFT PLAYER IN SIM ----
    function draftPlayerInSim(name) {
        const prospect = draftProspects.find(p => p.name === name);
        if (!prospect) return;

        const availablePicks = draftPicks.filter(p => !p.used);
        const giantsPick = availablePicks[0];
        if (!giantsPick) {
            showToast("No more draft picks!", "error");
            return;
        }

        showConfirmModal(
            `Draft ${prospect.name}?`,
            `Round ${giantsPick.round}, Pick #${giantsPick.overall}`,
            `<div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span>Position:</span><span style="font-weight:700;">${prospect.pos}</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span>College:</span><span style="font-weight:700;">${prospect.college}</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span>Rookie Deal:</span><span style="font-weight:700;">${formatMoney(prospect.rookieContract.total)} / ${prospect.rookieContract.years}yr</span>
            </div>
            <div style="display:flex;justify-content:space-between;">
                <span>Cap Hit (AAV):</span><span style="color:var(--red);font-weight:700;">${formatMoney(prospect.rookieContract.aav)}</span>
            </div>`,
            () => {
                pushUndo();
                // Add to roster
                roster.push({
                    name: prospect.name,
                    pos: prospect.pos,
                    age: prospect.age,
                    capHit: prospect.rookieContract.aav,
                    baseSalary: Math.round(prospect.rookieContract.aav * 0.4),
                    signingBonus: prospect.rookieContract.signingBonus,
                    deadCap: prospect.rookieContract.signingBonus,
                    yearsLeft: prospect.rookieContract.years,
                    totalContract: prospect.rookieContract.total,
                    ovr: prospect.ovr,
                });

                // Mark pick as used
                giantsPick.used = true;
                giantsPick.player = prospect.name;

                // Record in history
                draftHistory.push({
                    overall: giantsPick.overall,
                    round: giantsPick.round,
                    team: { abbr: "NYG", name: "New York Giants" },
                    player: prospect,
                    isGiants: true,
                });

                // Remove from board
                draftProspects = draftProspects.filter(p => p.name !== name);

                addTransaction("draft", `Drafted <strong>${prospect.name}</strong> (${prospect.pos}, ${prospect.college}) — Rd ${giantsPick.round}, #${giantsPick.overall}`, `-${formatMoney(prospect.rookieContract.aav)}/yr`);
                closeConfirmModal();
                showPickCelebration(prospect, giantsPick);
                saveGame();

                // Advance
                currentOverallPick = giantsPick.overall + 1;

                if (draftPicks.filter(p => !p.used).length === 0) {
                    draftPhase = "complete";
                    renderDraft();
                    updateCapDisplay();
                } else {
                    draftPhase = "simming";
                    renderDraft();
                    updateCapDisplay();
                    simulateOtherTeamPicks();
                }
            }
        );
    }

    // ---- DRAFT COMPLETE PHASE ----
    function renderDraftComplete() {
        const controls = document.getElementById("draft-controls");
        controls.innerHTML = `
            <div class="draft-complete-banner">🏈 DRAFT COMPLETE</div>
            <div class="draft-complete-actions">
                <button class="restart-draft-btn" onclick="window.app.restartDraft()">↺ Restart Draft</button>
            </div>`;

        const board = document.getElementById("draft-board");
        const giantsPicks = draftHistory.filter(e => e.isGiants);

        // Compute overall draft class grade
        const gradePoints = { 'A+': 5, 'A': 4, 'B+': 3, 'B': 2, 'C': 1, 'D': 0 };
        const grades = giantsPicks.map(e => getPickGrade(e.player.ovr, e.round || Math.ceil(e.overall / 32)));
        const avg = grades.reduce((s, g) => s + (gradePoints[g.grade] || 0), 0) / (grades.length || 1);
        const overallGrade = avg >= 4.5 ? 'A+' : avg >= 3.5 ? 'A' : avg >= 2.5 ? 'B+' : avg >= 1.5 ? 'B' : avg >= 0.5 ? 'C' : 'D';
        const overallColor = avg >= 3.5 ? 'var(--elite)' : avg >= 2 ? '#5ba3f5' : avg >= 1 ? 'var(--purple)' : 'var(--yellow)';

        // Needs addressed
        const idealCounts = { QB:2, RB:3, WR:5, TE:2, OL:8, EDGE:4, DL:4, LB:3, CB:5, S:4 };
        const needsAddressed = [...new Set(
            giantsPicks
                .filter(e => (roster.filter(p => p.pos === e.player.pos).length) <= (idealCounts[e.player.pos] || 0))
                .map(e => e.player.pos)
        )];

        let html = `<div class="draft-class-section">
            <div class="draft-class-header">
                <div class="draft-class-title">Your 2026 Draft Class</div>
                <div class="draft-class-overall-grade" style="color:${overallColor}">Class: ${overallGrade}</div>
            </div>
            ${needsAddressed.length > 0 ? `<div class="draft-needs-addressed">✓ Needs addressed: ${needsAddressed.join(' · ')}</div>` : ''}`;

        giantsPicks.forEach((entry) => {
            const round = entry.round || Math.ceil(entry.overall / 32);
            const grade = getPickGrade(entry.player.ovr, round);
            html += `
                <div class="draft-class-card">
                    <div class="player-ovr ${getOvrClass(entry.player.ovr)}">${entry.player.ovr}</div>
                    <div class="player-info">
                        <div class="player-name-row">
                            <span class="player-name">${entry.player.name}</span>
                            <span class="player-pos pos-${entry.player.pos}">${entry.player.pos}</span>
                        </div>
                        <div class="prospect-college">${entry.player.college} · Rd ${round}, Pick #${entry.overall}</div>
                        <div class="fa-description">${entry.player.description}</div>
                    </div>
                    <div class="draft-pick-grade-col">
                        <div class="draft-pick-grade" style="color:${grade.color}">${grade.grade}</div>
                        <div style="font-size:11px;color:var(--text-muted);">${formatMoney(entry.player.rookieContract.aav)}/yr</div>
                    </div>
                </div>`;
        });
        html += '</div>';
        html += renderDraftHistoryList();
        board.innerHTML = html;
    }

    function restartDraft() {
        if (simTimerId) { clearInterval(simTimerId); simTimerId = null; }
        simTickFn = null;
        // Remove drafted rookies from roster (only those drafted in this session)
        const draftedNames = new Set(draftHistory.filter(e => e.isGiants).map(e => e.player.name));
        roster = roster.filter(p => !draftedNames.has(p.name));
        transactions = transactions.filter(t => t.type !== 'draft');
        // Reset draft state
        draftPhase = "scouting";
        draftHistory = [];
        currentOverallPick = 1;
        simPicksRemaining = 0;
        draftProspects = JSON.parse(JSON.stringify(DRAFT_PROSPECTS));
        draftPicks = draftPicks.map(p => ({ ...p, used: false, player: undefined }));
        saveGame();
        updateCapDisplay();
        renderDraft();
        showToast("Draft reset. Scout the board and start again!", "info");
    }

    function showPickCelebration(prospect, pick) {
        const overlay = document.createElement('div');
        overlay.className = 'pick-celebration';
        overlay.innerHTML = `
            <div class="celebration-inner">
                <div class="celebration-logo">NYG</div>
                <div class="celebration-round">ROUND ${pick.round} · PICK #${pick.overall}</div>
                <div class="celebration-text">THE NEW YORK GIANTS SELECT</div>
                <div class="celebration-name">${prospect.name}</div>
                <div class="celebration-pos">${prospect.pos} · ${prospect.college}</div>
                <div class="celebration-ovr">
                    <span class="player-ovr ${getOvrClass(prospect.ovr)}" style="width:52px;height:52px;font-size:22px;">${prospect.ovr}</span>
                </div>
            </div>`;
        document.body.appendChild(overlay);
        overlay.addEventListener('click', () => overlay.remove());
        setTimeout(() => overlay.classList.add('celebration-fade'), 2200);
        setTimeout(() => { if (overlay.parentNode) overlay.remove(); }, 2700);
    }

    // ---- RENDER TRANSACTIONS ----
    let txFilter = "all";

    function renderTransactions() {
        const list = document.getElementById("transactions-list");
        if (transactions.length === 0) {
            list.innerHTML = '<div class="empty-state">No transactions yet. Cut, sign, or draft players to see activity here.</div>';
            return;
        }

        // Count by type
        const counts = { all: transactions.length };
        transactions.forEach(t => { counts[t.type] = (counts[t.type] || 0) + 1; });

        const filterTypes = [
            { key: "all", label: "All" },
            { key: "cut", label: "Cuts" },
            { key: "sign", label: "Signings" },
            { key: "trade", label: "Trades" },
            { key: "draft", label: "Draft" },
            { key: "restructure", label: "Restructures" },
        ];

        const filterHtml = `<div class="tx-filters">${filterTypes.filter(f => counts[f.key]).map(f =>
            `<button class="tx-filter-btn ${txFilter === f.key ? 'active' : ''}" onclick="window.app.setTxFilter('${f.key}')">${f.label} (${counts[f.key]})</button>`
        ).join("")}</div>`;

        const undoBtn = undoStack.length > 0
            ? `<div class="tx-toolbar"><button class="undo-btn" onclick="window.app.undoLastTransaction()">↩ Undo Last</button></div>`
            : '';

        const filtered = txFilter === "all" ? transactions : transactions.filter(t => t.type === txFilter);

        list.innerHTML = filterHtml + undoBtn + filtered.map((tx) => {
            const iconMap = { cut: "✂️", sign: "✍️", draft: "🎓", trade: "🔄", restructure: "💰" };
            const classMap = { cut: "tx-cut", sign: "tx-sign", draft: "tx-draft", trade: "tx-trade", restructure: "tx-restructure" };
            const moneyClass = (tx.type === "cut" || tx.type === "trade" || tx.type === "restructure") ? "saved" : "spent";
            return `
                <div class="transaction-item">
                    <div class="tx-icon ${classMap[tx.type]}">${iconMap[tx.type]}</div>
                    <div class="tx-text">${tx.text}</div>
                    <div>
                        <div class="tx-money ${moneyClass}">${tx.money}</div>
                        <div class="tx-time">${tx.time}</div>
                    </div>
                </div>`;
        }).join("");
    }

    function setTxFilter(type) {
        txFilter = type;
        renderTransactions();
    }

    // ---- RENDER ANALYSIS ----
    function renderAnalysis() {
        const container = document.getElementById("analysis-content");

        // Group roster by position
        const posGroups = {
            QB: { label: "Quarterbacks", ideal: 2 },
            RB: { label: "Running Backs", ideal: 4 },
            WR: { label: "Wide Receivers", ideal: 5 },
            TE: { label: "Tight Ends", ideal: 2 },
            OL: { label: "Offensive Line", ideal: 8 },
            DL: { label: "Defensive Line", ideal: 4 },
            EDGE: { label: "Edge Rushers", ideal: 4 },
            LB: { label: "Linebackers", ideal: 3 },
            CB: { label: "Cornerbacks", ideal: 5 },
            S: { label: "Safeties", ideal: 4 },
            K: { label: "Kicker", ideal: 1 },
            P: { label: "Punter", ideal: 1 },
        };

        // Calculate team OVR
        const teamOvr = roster.length > 0 ? Math.round(roster.reduce((s, p) => s + p.ovr, 0) / roster.length) : 0;
        const totalCap = roster.reduce((s, p) => s + p.capHit, 0);
        const starterOvrs = [];

        let groupsHtml = "";
        Object.entries(posGroups).forEach(([pos, info]) => {
            const players = roster.filter(p => p.pos === pos).sort((a, b) => b.ovr - a.ovr);
            const count = players.length;
            const avgOvr = count > 0 ? Math.round(players.reduce((s, p) => s + p.ovr, 0) / count) : 0;
            const capSpent = players.reduce((s, p) => s + p.capHit, 0);
            const capPct = totalCap > 0 ? ((capSpent / totalCap) * 100).toFixed(1) : 0;

            // Track top starters for team grade
            if (count > 0) starterOvrs.push(players[0].ovr);

            // Need assessment
            let needLevel, needLabel;
            if (count === 0) { needLevel = "critical"; needLabel = "CRITICAL"; }
            else if (count < info.ideal - 1) { needLevel = "high"; needLabel = "HIGH NEED"; }
            else if (count < info.ideal) { needLevel = "medium"; needLabel = "NEED"; }
            else if (avgOvr < 70) { needLevel = "medium"; needLabel = "UPGRADE"; }
            else { needLevel = "low"; needLabel = "SET"; }

            const topPlayer = players[0];
            groupsHtml += `
                <div class="analysis-group">
                    <div class="ag-header">
                        <div class="ag-pos">${pos}</div>
                        <div class="ag-info">
                            <div class="ag-label">${info.label}</div>
                            <div class="ag-count">${count} player${count !== 1 ? "s" : ""} • Avg OVR: <strong>${avgOvr}</strong></div>
                        </div>
                        <div class="ag-need need-${needLevel}">${needLabel}</div>
                    </div>
                    <div class="ag-details">
                        <div class="ag-cap">${formatMoney(capSpent)} (${capPct}% of cap)</div>
                        ${topPlayer ? `<div class="ag-best">Best: ${topPlayer.name} (${topPlayer.ovr})</div>` : ''}
                    </div>
                    ${count > 0 ? `<div class="ag-players">${players.map(p =>
                        `<span class="ag-player-chip"><span class="player-ovr ${getOvrClass(p.ovr)}" style="width:22px;height:22px;font-size:10px;border-radius:4px;">${p.ovr}</span> ${p.name}</span>`
                    ).join("")}</div>` : ''}
                </div>`;
        });

        // Calculate team grade
        const gradeOvr = starterOvrs.length > 0 ? Math.round(starterOvrs.reduce((s, v) => s + v, 0) / starterOvrs.length) : 0;
        let teamGrade, gradeColor;
        if (gradeOvr >= 85) { teamGrade = "A"; gradeColor = "var(--green)"; }
        else if (gradeOvr >= 80) { teamGrade = "B+"; gradeColor = "var(--green)"; }
        else if (gradeOvr >= 76) { teamGrade = "B"; gradeColor = "var(--blue-accent)"; }
        else if (gradeOvr >= 72) { teamGrade = "C+"; gradeColor = "var(--yellow)"; }
        else if (gradeOvr >= 68) { teamGrade = "C"; gradeColor = "var(--orange)"; }
        else { teamGrade = "D"; gradeColor = "var(--red)"; }

        // Cap allocation bar
        const capUsed = getCapUsed();
        const capPctUsed = Math.min((capUsed / SALARY_CAP) * 100, 100);
        const deadPct = (deadMoney / SALARY_CAP) * 100;

        // Top 5 cap hits
        const topContracts = [...roster].sort((a, b) => b.capHit - a.capHit).slice(0, 5);
        const topHtml = topContracts.map(p =>
            `<div class="top-contract-row">
                <span>${p.name} <span class="player-pos pos-${p.pos}" style="font-size:9px;">${p.pos}</span></span>
                <span style="font-weight:700;color:var(--green);">${formatMoney(p.capHit)}</span>
            </div>`
        ).join("");

        container.innerHTML = `
            <div class="analysis-header">
                <div class="team-grade-card">
                    <div class="tg-label">TEAM GRADE</div>
                    <div class="tg-grade" style="color:${gradeColor};">${teamGrade}</div>
                    <div class="tg-ovr">Avg Starter OVR: ${gradeOvr}</div>
                </div>
                <div class="team-stats-card">
                    <div class="ts-row"><span>Team OVR</span><strong>${teamOvr}</strong></div>
                    <div class="ts-row"><span>Roster Size</span><strong>${roster.length} players</strong></div>
                    <div class="ts-row"><span>Cap Used</span><strong>${formatMoney(capUsed)}</strong></div>
                    <div class="ts-row"><span>Cap Space</span><strong style="color:${getCapSpace() >= 0 ? 'var(--green)' : 'var(--red)'};">${formatMoney(getCapSpace())}</strong></div>
                    <div class="ts-row"><span>Dead Money</span><strong style="color:var(--red);">${formatMoney(deadMoney)}</strong></div>
                    <div class="ts-row"><span>Transactions</span><strong>${transactions.length}</strong></div>
                </div>
            </div>
            <div class="cap-bar-section">
                <div class="analysis-title">Cap Allocation</div>
                <div class="cap-bar-container">
                    <div class="cap-bar-fill" style="width:${capPctUsed}%;">
                        <div class="cap-bar-dead" style="width:${deadPct > 0 ? (deadPct / capPctUsed * 100) : 0}%;"></div>
                    </div>
                </div>
                <div class="cap-bar-labels">
                    <span>${formatMoney(capUsed)} used</span>
                    <span style="color:var(--green);">${formatMoney(getCapSpace())} available</span>
                </div>
            </div>
            ${generateCapTrend()}
            <div class="top-contracts-section">
                <div class="analysis-title">Top 5 Cap Hits</div>
                ${topHtml}
            </div>
            <div class="analysis-title">Position Group Breakdown</div>
            ${groupsHtml}
            ${transactions.length > 0 ? generateReportCard() : ''}`;
    }

    function generateCapTrend() {
        // Build cap space history from transactions (oldest first)
        const txWithCap = [...transactions].reverse().filter(t => t.capSpaceAfter !== undefined);
        if (txWithCap.length < 2) return ''; // need at least 2 data points

        // Calculate starting cap space (before any transactions)
        const initialCap = SALARY_CAP - INITIAL_ROSTER.reduce((s, p) => s + p.capHit, 0) - (typeof DEAD_MONEY !== 'undefined' ? DEAD_MONEY : 0);

        const points = [{ label: "Start", value: initialCap }];
        txWithCap.forEach((tx, i) => {
            const clean = tx.text.replace(/<[^>]*>/g, "").substring(0, 20);
            points.push({ label: clean, value: tx.capSpaceAfter });
        });

        const maxVal = Math.max(...points.map(p => p.value));
        const minVal = Math.min(...points.map(p => p.value));
        const range = maxVal - minVal || 1;

        let barsHtml = points.map((p, i) => {
            const pct = Math.max(5, ((p.value - minVal) / range) * 100);
            const color = p.value >= 0 ? "var(--green)" : "var(--red)";
            return `<div class="ct-bar-wrap" title="${formatMoney(p.value)}">
                <div class="ct-bar" style="height:${pct}%;background:${color};"></div>
                <div class="ct-bar-val">${formatMoney(p.value)}</div>
            </div>`;
        }).join("");

        return `<div class="cap-trend-section">
            <div class="analysis-title">Cap Space Trend</div>
            <div class="ct-chart">${barsHtml}</div>
        </div>`;
    }

    function generateReportCard() {
        const grades = [];

        // 1. Cap management grade
        const capPctFree = getCapSpace() / SALARY_CAP * 100;
        let capGrade, capNote;
        if (getCapSpace() < 0) { capGrade = "F"; capNote = "Over the cap — need to free space immediately"; }
        else if (capPctFree < 2) { capGrade = "C-"; capNote = "Dangerously thin cap cushion"; }
        else if (capPctFree < 5) { capGrade = "B-"; capNote = "Tight but manageable — limited flexibility"; }
        else if (capPctFree < 10) { capGrade = "B+"; capNote = "Solid cap management with room to maneuver"; }
        else if (capPctFree < 20) { capGrade = "A"; capNote = "Excellent cap position with flexibility"; }
        else { capGrade = "A-"; capNote = "Plenty of room — could be more aggressive"; }
        grades.push({ label: "Cap Management", grade: capGrade, note: capNote });

        // 2. Roster construction grade (based on needs filled)
        const needPositions = ["QB","RB","WR","TE","OL","EDGE","DL","LB","CB","S"];
        const idealCounts = { QB:2, RB:3, WR:5, TE:2, OL:8, EDGE:4, DL:4, LB:3, CB:5, S:4 };
        let filledPositions = 0;
        let criticalGaps = 0;
        needPositions.forEach(pos => {
            const count = roster.filter(p => p.pos === pos).length;
            if (count >= idealCounts[pos] - 1) filledPositions++;
            if (count === 0) criticalGaps++;
        });
        let rosterGrade, rosterNote;
        if (criticalGaps >= 3) { rosterGrade = "D"; rosterNote = `${criticalGaps} position groups with zero players`; }
        else if (criticalGaps >= 1) { rosterGrade = "C"; rosterNote = `${criticalGaps} empty position group${criticalGaps > 1 ? 's' : ''} — critical gaps`; }
        else if (filledPositions >= 9) { rosterGrade = "A"; rosterNote = "Nearly complete roster with all positions filled"; }
        else if (filledPositions >= 7) { rosterGrade = "B+"; rosterNote = "Most positions well-stocked"; }
        else if (filledPositions >= 5) { rosterGrade = "B-"; rosterNote = "Several positions still need depth"; }
        else { rosterGrade = "C+"; rosterNote = "Roster has notable holes to fill"; }
        grades.push({ label: "Roster Balance", grade: rosterGrade, note: rosterNote });

        // 3. Draft grade (if draft happened)
        const giantsDraftPicks = draftHistory.filter(d => d.isGiants);
        if (giantsDraftPicks.length > 0) {
            const avgDraftOvr = Math.round(giantsDraftPicks.reduce((s, d) => s + d.player.ovr, 0) / giantsDraftPicks.length);
            const addressedNeeds = new Set(giantsDraftPicks.map(d => d.player.pos));
            let draftGrade, draftNote;
            if (avgDraftOvr >= 82 && addressedNeeds.size >= 4) { draftGrade = "A"; draftNote = `${giantsDraftPicks.length} picks, avg ${avgDraftOvr} OVR — elite draft class`; }
            else if (avgDraftOvr >= 78) { draftGrade = "B+"; draftNote = `${giantsDraftPicks.length} picks, avg ${avgDraftOvr} OVR — strong selections`; }
            else if (avgDraftOvr >= 72) { draftGrade = "B"; draftNote = `${giantsDraftPicks.length} picks, avg ${avgDraftOvr} OVR — solid value`; }
            else if (avgDraftOvr >= 66) { draftGrade = "C+"; draftNote = `${giantsDraftPicks.length} picks, avg ${avgDraftOvr} OVR — mixed results`; }
            else { draftGrade = "C"; draftNote = `${giantsDraftPicks.length} picks, avg ${avgDraftOvr} OVR — developmental class`; }
            grades.push({ label: "Draft Class", grade: draftGrade, note: draftNote });
        }

        // 4. Free agency grade
        const signings = transactions.filter(t => t.type === "sign");
        if (signings.length > 0) {
            const signedPlayers = signings.map(s => {
                const clean = s.text.replace(/<[^>]*>/g, "");
                const nameMatch = clean.match(/Signed\s+(.+?)\s*\(/);
                return nameMatch ? roster.find(p => p.name === nameMatch[1]) : null;
            }).filter(Boolean);
            const avgSignOvr = signedPlayers.length > 0 ? Math.round(signedPlayers.reduce((s, p) => s + p.ovr, 0) / signedPlayers.length) : 0;
            let faGrade, faNote;
            if (avgSignOvr >= 85) { faGrade = "A"; faNote = `${signings.length} signing${signings.length > 1 ? 's' : ''}, avg ${avgSignOvr} OVR — marquee additions`; }
            else if (avgSignOvr >= 80) { faGrade = "B+"; faNote = `${signings.length} signing${signings.length > 1 ? 's' : ''}, avg ${avgSignOvr} OVR — quality starters`; }
            else if (avgSignOvr >= 74) { faGrade = "B"; faNote = `${signings.length} signing${signings.length > 1 ? 's' : ''}, avg ${avgSignOvr} OVR — solid additions`; }
            else if (avgSignOvr >= 68) { faGrade = "C+"; faNote = `${signings.length} signing${signings.length > 1 ? 's' : ''}, avg ${avgSignOvr} OVR — depth signings`; }
            else { faGrade = "C"; faNote = `${signings.length} signing${signings.length > 1 ? 's' : ''} — mostly roster filler`; }
            grades.push({ label: "Free Agency", grade: faGrade, note: faNote });
        }

        // 5. Activity grade
        const activity = transactions.length;
        let actGrade, actNote;
        if (activity >= 15) { actGrade = "A"; actNote = `${activity} moves — aggressive, complete overhaul`; }
        else if (activity >= 10) { actGrade = "B+"; actNote = `${activity} moves — active offseason`; }
        else if (activity >= 5) { actGrade = "B"; actNote = `${activity} moves — measured approach`; }
        else if (activity >= 2) { actGrade = "C+"; actNote = `${activity} moves — conservative strategy`; }
        else { actGrade = "C"; actNote = `${activity} move — minimal changes`; }
        grades.push({ label: "Activity Level", grade: actGrade, note: actNote });

        // Overall grade (average letter grades)
        const gradeToNum = { "A+":4.3,"A":4,"A-":3.7,"B+":3.3,"B":3,"B-":2.7,"C+":2.3,"C":2,"C-":1.7,"D+":1.3,"D":1,"D-":0.7,"F":0 };
        const numToGrade = (n) => { if(n>=4.15) return "A+"; if(n>=3.85) return "A"; if(n>=3.5) return "A-"; if(n>=3.15) return "B+"; if(n>=2.85) return "B"; if(n>=2.5) return "B-"; if(n>=2.15) return "C+"; if(n>=1.85) return "C"; if(n>=1.5) return "C-"; if(n>=1.15) return "D+"; if(n>=0.85) return "D"; if(n>=0.5) return "D-"; return "F"; };
        const avgNum = grades.reduce((s, g) => s + (gradeToNum[g.grade] || 2), 0) / grades.length;
        const overallGrade = numToGrade(avgNum);

        const gradeColorFn = (g) => {
            const n = gradeToNum[g] || 2;
            if (n >= 3.5) return "var(--green)";
            if (n >= 2.5) return "var(--blue-accent)";
            if (n >= 1.5) return "var(--yellow)";
            return "var(--red)";
        };

        let html = `<div class="report-card">
            <div class="analysis-title">Offseason Report Card</div>
            <div class="rc-overall">
                <div class="rc-overall-label">OVERALL GRADE</div>
                <div class="rc-overall-grade" style="color:${gradeColorFn(overallGrade)};">${overallGrade}</div>
            </div>
            <div class="rc-grades">`;

        grades.forEach(g => {
            html += `<div class="rc-grade-row">
                <span class="rc-category">${g.label}</span>
                <span class="rc-grade" style="color:${gradeColorFn(g.grade)};">${g.grade}</span>
                <span class="rc-note">${g.note}</span>
            </div>`;
        });

        html += `</div></div>`;
        return html;
    }

    // ---- RENDER CURRENT TAB ----
    function renderCurrentTab() {
        updateCapDisplay();
        switch (currentTab) {
            case "roster": renderRoster(); break;
            case "free-agents": renderFreeAgents(); break;
            case "draft": renderDraft(); break;
            case "transactions": renderTransactions(); break;
            case "analysis": renderAnalysis(); break;
        }
    }

    // ---- OPEN PLAYER MODAL ----
    function openPlayerModal(source, name) {
        let player;
        if (source === "roster") {
            player = roster.find((p) => p.name === name);
        } else {
            player = freeAgents.find((p) => p.name === name);
        }
        if (!player) return;

        const modal = document.getElementById("player-modal");
        const body = document.getElementById("modal-body");

        if (source === "roster") {
            body.innerHTML = `
                <div class="modal-player-header">
                    <div class="modal-player-ovr ${getOvrClass(player.ovr)}">${player.ovr}</div>
                    <div>
                        <div class="modal-player-name">${player.name}</div>
                        <div class="modal-player-pos-age">${player.pos} • Age: ${player.age}</div>
                    </div>
                </div>
                <div class="modal-section">
                    <div class="modal-section-title">Contract Details</div>
                    <div class="contract-grid">
                        <div class="contract-item">
                            <div class="label">Cap Hit</div>
                            <div class="value green">${formatMoneyFull(player.capHit)}</div>
                        </div>
                        <div class="contract-item">
                            <div class="label">Base Salary</div>
                            <div class="value">${formatMoneyFull(player.baseSalary)}</div>
                        </div>
                        <div class="contract-item">
                            <div class="label">Signing Bonus</div>
                            <div class="value">${formatMoneyFull(player.signingBonus)}</div>
                        </div>
                        <div class="contract-item">
                            <div class="label">Dead Cap (if cut)</div>
                            <div class="value red">${formatMoneyFull(player.deadCap)}</div>
                        </div>
                        <div class="contract-item">
                            <div class="label">Years Remaining</div>
                            <div class="value">${player.yearsLeft}</div>
                        </div>
                        <div class="contract-item">
                            <div class="label">Total Contract</div>
                            <div class="value">${formatMoneyFull(player.totalContract)}</div>
                        </div>
                        <div class="contract-item" style="grid-column: span 2; background: rgba(34,197,94,0.1); border: 1px solid rgba(34,197,94,0.2);">
                            <div class="label">Cap Savings if Cut</div>
                            <div class="value green" style="font-size: 20px;">${formatMoneyFull(player.capHit - player.deadCap)}</div>
                        </div>
                    </div>
                    ${(() => {
                        if (player.restructuredThisYear) {
                            return `<div class="restructure-preview rp-done">
                                <div class="rp-label">💰 Already Restructured This Season</div>
                                <div class="rp-savings" style="color:var(--text-muted);">Cannot restructure the same player twice in one year</div>
                            </div>`;
                        }
                        if (canRestructure(player)) {
                            const r = getRestructureDetails(player);
                            const riskBadge = r.deadCapRisk ? `<span class="rp-risk-badge">⚠️ High Risk</span>` : '';
                            return `<div class="restructure-preview">
                                <div class="rp-label">💰 Restructure Available ${riskBadge}</div>
                                <div class="rp-row"><span>This year savings:</span><span class="rp-green">${formatMoney(r.capSavings)}</span></div>
                                <div class="rp-row"><span>Future hit/yr:</span><span class="rp-amber">+${formatMoney(r.futureHitPerYear)}</span></div>
                                <div class="rp-row"><span>New dead cap:</span><span class="rp-red">${formatMoney(r.newDeadCap)}</span></div>
                            </div>`;
                        }
                        if (canVoidRestructure(player)) {
                            const r = getRestructureDetails(player, true);
                            return `<div class="restructure-preview rp-void">
                                <div class="rp-label">💰 Void-Year Restructure Available</div>
                                <div class="rp-row"><span>This year savings:</span><span class="rp-green">${formatMoney(r.capSavings)}</span></div>
                                <div class="rp-row"><span>Void years added:</span><span class="rp-amber">${r.voidYearsAdded}</span></div>
                                <div class="rp-row"><span>Dead cap when void triggers:</span><span class="rp-red">${formatMoney(r.newDeadCap)}</span></div>
                            </div>`;
                        }
                        if (player.baseSalary - NFL_MIN_SALARY < MIN_CONVERTIBLE) {
                            return `<div class="restructure-preview rp-ineligible">
                                <div class="rp-label">Restructure Not Available</div>
                                <div class="rp-savings" style="color:var(--text-muted);">Base salary too close to league minimum (${formatMoney(NFL_MIN_SALARY)})</div>
                            </div>`;
                        }
                        return '';
                    })()}
                </div>
                ${isTradeable(player.name) ? (() => {
                    const tv = getTradeValue(player.name);
                    const picksStr = tv.returns.map(r => `Rd ${r.round} (#${r.overall})`).join(" + ");
                    const tradeSav = player.capHit - tv.tradeDeadCap;
                    const cutSav = player.capHit - player.deadCap;
                    const advantage = tradeSav - cutSav;
                    return `
                    <div class="modal-section">
                        <div class="modal-section-title">Trade Value</div>
                        <div class="trade-value-box">
                            <div class="trade-partner">Trade partner: <strong>${tv.tradePartner}</strong></div>
                            <div class="trade-return">Return: <strong>${picksStr}</strong></div>
                            <div class="trade-cap-row">
                                <span>Trade dead cap:</span>
                                <span style="color:var(--red);font-weight:700;">${tv.tradeDeadCap === 0 ? '$0' : formatMoney(tv.tradeDeadCap)}</span>
                            </div>
                            <div class="trade-cap-row">
                                <span>Cap savings:</span>
                                <span style="color:var(--green);font-weight:700;">${formatMoney(tradeSav)}</span>
                            </div>
                            ${advantage > 0 ? `<div class="trade-cap-row trade-advantage">
                                <span>Saves vs. cutting:</span>
                                <span style="color:var(--orange);font-weight:700;">+${formatMoney(advantage)}</span>
                            </div>` : ''}
                            <div class="trade-reason">${tv.reason}</div>
                        </div>
                    </div>`;
                })() : ''}
                <div class="modal-actions">
                    <button class="btn btn-cancel" onclick="window.app.closeModal()">Close</button>
                    <button class="btn btn-compare" onclick="window.app.addToCompare('${esc(player.name)}')">⚖️ Compare</button>
                    ${canRestructure(player) ? `<button class="btn btn-restructure" onclick="window.app.restructureContract('${esc(player.name)}', false)">💰 Restructure</button>` : ''}
                    ${canVoidRestructure(player) ? `<button class="btn btn-restructure" onclick="window.app.restructureContract('${esc(player.name)}', true)" style="background:var(--purple);">💰 Restructure (Void Yrs)</button>` : ''}
                    ${isTradeable(player.name) ? `<button class="btn btn-trade" onclick="window.app.tradePlayer('${esc(player.name)}')">🔄 Trade</button>` : ''}
                    <button class="btn btn-cut" onclick="window.app.cutPlayer('${esc(player.name)}')">✂️ Cut Player</button>
                </div>`;
        } else {
            // Free agent modal
            body.innerHTML = `
                <div class="modal-player-header">
                    <div class="modal-player-ovr ${getOvrClass(player.ovr)}">${player.ovr}</div>
                    <div>
                        <div class="modal-player-name">${player.name}</div>
                        <div class="modal-player-pos-age">${player.pos} • Age: ${player.age} • From: ${player.prevTeam}</div>
                    </div>
                </div>
                <div class="modal-section">
                    <p style="color: var(--text-secondary); font-style: italic; margin-bottom: 16px;">${player.description}</p>
                    <div class="modal-section-title">Projected Contract</div>
                    <div class="contract-grid">
                        <div class="contract-item">
                            <div class="label">Annual Salary (AAV)</div>
                            <div class="value green">${formatMoneyFull(player.predictedAAV)}</div>
                        </div>
                        <div class="contract-item">
                            <div class="label">Contract Length</div>
                            <div class="value">${player.predictedYears} years</div>
                        </div>
                        <div class="contract-item" style="grid-column: span 2;">
                            <div class="label">Total Value</div>
                            <div class="value" style="font-size: 20px;">${formatMoneyFull(player.predictedTotal)}</div>
                        </div>
                    </div>
                </div>
                <div style="background: var(--dark-bg); padding: 12px; border-radius: 8px; margin-bottom: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="color: var(--text-muted); font-size: 13px;">Your cap space:</span>
                        <span style="font-weight: 800; color: ${getCapSpace() >= player.predictedAAV ? "var(--green)" : "var(--red)"};">${formatMoney(getCapSpace())}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px;">
                        <span style="color: var(--text-muted); font-size: 13px;">After signing:</span>
                        <span style="font-weight: 800; color: ${getCapSpace() - player.predictedAAV >= 0 ? "var(--green)" : "var(--red)"};">${formatMoney(getCapSpace() - player.predictedAAV)}</span>
                    </div>
                </div>
                <div class="modal-actions">
                    <button class="btn btn-cancel" onclick="window.app.closeModal()">Close</button>
                    <button class="btn btn-compare" onclick="window.app.addToCompare('${esc(player.name)}')">⚖️ Compare</button>
                    <button class="btn btn-sign" onclick="window.app.signFreeAgent('${esc(player.name)}')">
                        ✍️ Sign Player
                    </button>
                </div>`;
        }

        modal.classList.remove("hidden");
    }

    // ---- CUT PLAYER ----
    function cutPlayer(name) {
        const player = roster.find((p) => p.name === name);
        if (!player) return;

        const savings = player.capHit - player.deadCap;

        showConfirmModal(
            "Cut " + player.name + "?",
            `This will remove ${player.name} from your roster.`,
            `<div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span>Dead Cap:</span><span style="color:var(--red);font-weight:700;">${formatMoney(player.deadCap)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;">
                <span>Cap Savings:</span><span style="color:var(--green);font-weight:700;">${formatMoney(savings)}</span>
            </div>`,
            () => {
                pushUndo();
                roster = roster.filter((p) => p.name !== name);
                deadMoney += player.deadCap; // add dead cap from cut player
                addTransaction("cut", `Released <strong>${player.name}</strong> (${player.pos})`, `+${formatMoney(savings)}`);
                showToast(`${player.name} has been released. Saved ${formatMoney(savings)}.`);
                closeModal();
                saveGame();
                renderCurrentTab();
            }
        );
    }

    // ---- TRADE PLAYER ----
    // In a trade, only the remaining prorated signing bonus stays as dead money.
    // Guaranteed base salary transfers to the acquiring team (unlike a cut).
    function tradePlayer(name) {
        const player = roster.find((p) => p.name === name);
        if (!player) return;

        const tv = getTradeValue(name);
        if (!tv) return;

        const picksStr = tv.returns.map(r => `Rd ${r.round} (#${r.overall})`).join(" + ");
        const tradeDead = tv.tradeDeadCap;
        const tradeSavings = player.capHit - tradeDead;
        const cutSavings = player.capHit - player.deadCap;
        const tradeAdvantage = tradeSavings - cutSavings;

        showConfirmModal(
            "Trade " + player.name + "?",
            `Trade to ${tv.tradePartner} for ${picksStr}.`,
            `<div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span>You receive:</span><span style="color:var(--green);font-weight:700;">${picksStr}</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span>Trade Dead Cap:</span><span style="color:var(--red);font-weight:700;">${formatMoney(tradeDead)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span>Cap Savings:</span><span style="color:var(--green);font-weight:700;">${formatMoney(tradeSavings)}</span>
            </div>
            ${tradeAdvantage > 0 ? `<div style="display:flex;justify-content:space-between;margin-top:4px;padding-top:6px;border-top:1px solid var(--border-color);">
                <span>Saves vs. cutting:</span><span style="color:var(--orange);font-weight:700;">+${formatMoney(tradeAdvantage)}</span>
            </div>` : ''}`,
            () => {
                pushUndo();
                // Remove player from roster
                roster = roster.filter((p) => p.name !== name);
                deadMoney += tradeDead; // Only prorated signing bonus stays as dead cap

                // Add acquired picks to draft picks array
                tv.returns.forEach((pick) => {
                    draftPicks.push({
                        round: pick.round,
                        pick: pick.pick,
                        overall: pick.overall,
                        acquired: `via ${tv.tradePartner} (${player.name} trade)`,
                    });
                });

                // Sort draft picks by overall pick number
                draftPicks.sort((a, b) => a.overall - b.overall);

                addTransaction("trade", `Traded <strong>${player.name}</strong> (${player.pos}) to ${tv.tradePartner} for <strong>${picksStr}</strong>`, `+${formatMoney(tradeSavings)}`);
                showToast(`${player.name} traded to ${tv.tradePartner} for ${picksStr}! Saved ${formatMoney(tradeSavings)}.`, "info");
                closeModal();
                saveGame();
                renderCurrentTab();
            }
        );
    }

    // ---- SIGN FREE AGENT ----
    function signFreeAgent(name) {
        const player = freeAgents.find((p) => p.name === name);
        if (!player) return;

        if (getCapSpace() < player.predictedAAV) {
            showToast("Not enough cap space! Free up cap room first.", "error");
            return;
        }

        const signingBonus = Math.round(player.predictedTotal * 0.4 / player.predictedYears);

        showConfirmModal(
            "Sign " + player.name + "?",
            `${player.predictedYears}-year deal worth ${formatMoney(player.predictedTotal)}.`,
            `<div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span>AAV (Cap Hit):</span><span style="color:var(--red);font-weight:700;">${formatMoney(player.predictedAAV)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span>Total Value:</span><span style="font-weight:700;">${formatMoney(player.predictedTotal)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;">
                <span>Cap Space After:</span><span style="color:${getCapSpace() - player.predictedAAV >= 0 ? "var(--green)" : "var(--red)"};font-weight:700;">${formatMoney(getCapSpace() - player.predictedAAV)}</span>
            </div>`,
            () => {
                pushUndo();
                const newPlayer = {
                    name: player.name,
                    pos: player.pos,
                    age: player.age,
                    capHit: player.predictedAAV,
                    baseSalary: Math.round(player.predictedAAV * 0.6),
                    signingBonus: signingBonus,
                    deadCap: Math.round(player.predictedTotal * 0.4),
                    yearsLeft: player.predictedYears,
                    totalContract: player.predictedTotal,
                    ovr: player.ovr,
                };
                roster.push(newPlayer);
                freeAgents = freeAgents.filter((p) => p.name !== name);
                addTransaction("sign", `Signed <strong>${player.name}</strong> (${player.pos}) — ${player.predictedYears}yr/${formatMoney(player.predictedTotal)}`, `-${formatMoney(player.predictedAAV)}/yr`);
                showToast(`${player.name} signed! ${player.predictedYears}yr/${formatMoney(player.predictedTotal)}`);
                closeModal();
                saveGame();
                renderCurrentTab();
            }
        );
    }

    // ---- CONTRACT RESTRUCTURE ----
    // Real NFL rules: convert base salary (above minimum floor) to signing bonus.
    // Signing bonus prorates over remaining years (max 5). Creates dead cap if player is cut.

    const NFL_MIN_SALARY = 1215000; // 2026 veteran minimum (4+ accrued seasons)
    const MIN_CONVERTIBLE = 500000; // must have at least $500K above floor to be worth restructuring

    function canRestructure(player) {
        const convertible = player.baseSalary - NFL_MIN_SALARY;
        return player.yearsLeft >= 2 &&
               convertible >= MIN_CONVERTIBLE &&
               !player.restructuredThisYear;
    }

    // Void-year restructure: player has 1 year left — team adds void years to extend proration window.
    // Requires player consent (auto-approved in simulator). Creates known future dead cap.
    function canVoidRestructure(player) {
        const convertible = player.baseSalary - NFL_MIN_SALARY;
        return player.yearsLeft === 1 &&
               convertible >= MIN_CONVERTIBLE &&
               !player.restructuredThisYear;
    }

    function getRestructureDetails(player, useVoidYears = false) {
        const convertible = Math.round(player.baseSalary - NFL_MIN_SALARY);
        const prorationYears = useVoidYears
            ? 5                                     // void years push proration to full 5
            : Math.min(player.yearsLeft, 5);        // can't exceed 5 per CBA
        const prorated = Math.round(convertible / prorationYears);
        const capSavings = convertible - prorated;          // relief this year
        const futureHitPerYear = prorated;                  // each remaining year costs this much more
        const newCapHit = player.capHit - capSavings;
        const newBaseSalary = player.baseSalary - convertible; // reduced to minimum floor
        // All unconsumed prorated bonus = dead cap if cut
        // If void years are used, dead cap triggers when real contract expires
        const newDeadCap = player.deadCap + convertible;
        const voidYearsAdded = useVoidYears ? (5 - player.yearsLeft) : 0;
        const deadCapRisk = newDeadCap > newCapHit; // cutting costs MORE than keeping
        return {
            convertible, prorationYears, prorated, capSavings,
            futureHitPerYear, newCapHit, newBaseSalary, newDeadCap,
            voidYearsAdded, deadCapRisk
        };
    }

    function restructureContract(name, useVoidYears = false) {
        const player = roster.find(p => p.name === name);
        const eligible = useVoidYears ? canVoidRestructure(player) : canRestructure(player);
        if (!player || !eligible) return;

        const r = getRestructureDetails(player, useVoidYears);
        const yearsLabel = useVoidYears
            ? `${player.yearsLeft} real + ${r.voidYearsAdded} void`
            : `${r.prorationYears}`;
        const title = useVoidYears
            ? `Restructure ${player.name} (Void Years)?`
            : `Restructure ${player.name}?`;
        const subtitle = useVoidYears
            ? `Add ${r.voidYearsAdded} void year(s) to extend proration. Void-year dead cap triggers when contract expires.`
            : `Convert base salary to signing bonus, prorated over ${r.prorationYears} years.`;

        const deadCapWarning = r.deadCapRisk
            ? `<div class="restructure-warning">⚠️ WARNING: After this restructure, cutting ${player.name} will cost more in dead cap than his current cap hit.</div>`
            : '';

        showConfirmModal(
            title,
            subtitle,
            `<div class="restructure-details-grid">
                <div class="rd-row">
                    <span class="rd-label">Amount converted</span>
                    <span class="rd-val">${formatMoney(r.convertible)}</span>
                </div>
                <div class="rd-row">
                    <span class="rd-label">Proration</span>
                    <span class="rd-val">${formatMoney(r.prorated)}/yr × ${yearsLabel} yrs</span>
                </div>
                <div class="rd-row rd-row-green">
                    <span class="rd-label">Cap savings <em>this year</em></span>
                    <span class="rd-val">${formatMoney(r.capSavings)}</span>
                </div>
                <div class="rd-row rd-row-amber">
                    <span class="rd-label">Future cap hit increase/yr</span>
                    <span class="rd-val">+${formatMoney(r.futureHitPerYear)}</span>
                </div>
                <div class="rd-row">
                    <span class="rd-label">New cap hit</span>
                    <span class="rd-val">${formatMoney(r.newCapHit)}</span>
                </div>
                <div class="rd-row rd-row-red">
                    <span class="rd-label">New dead cap if cut</span>
                    <span class="rd-val">${formatMoney(r.newDeadCap)}</span>
                </div>
            </div>
            ${deadCapWarning}`,
            () => {
                pushUndo();
                player.capHit = r.newCapHit;
                player.baseSalary = r.newBaseSalary;
                player.signingBonus = (player.signingBonus || 0) + r.prorated;
                player.deadCap = r.newDeadCap;
                player.restructuredThisYear = true;
                if (useVoidYears) player.voidYears = (player.voidYears || 0) + r.voidYearsAdded;
                const voidNote = useVoidYears ? ` (${r.voidYearsAdded} void yr${r.voidYearsAdded > 1 ? 's' : ''} added)` : '';
                addTransaction("restructure", `Restructured <strong>${player.name}</strong> (${player.pos})${voidNote} — freed ${formatMoney(r.capSavings)}, dead cap now ${formatMoney(r.newDeadCap)}`, `+${formatMoney(r.capSavings)}`);
                showToast(`${player.name} restructured! Freed ${formatMoney(r.capSavings)} in cap space.`);
                closeConfirmModal();
                closeModal();
                saveGame();
                updateCapDisplay();
                renderCurrentTab();
            }
        );
    }

    // ---- MODAL MANAGEMENT ----
    function closeModal() {
        document.getElementById("player-modal").classList.add("hidden");
    }

    function closeConfirmModal() {
        document.getElementById("confirm-modal").classList.add("hidden");
    }

    function showConfirmModal(title, message, details, onConfirm) {
        document.getElementById("confirm-title").textContent = title;
        document.getElementById("confirm-message").textContent = message;
        document.getElementById("confirm-details").innerHTML = details;
        document.getElementById("confirm-modal").classList.remove("hidden");

        const confirmBtn = document.getElementById("confirm-ok");
        const cancelBtn = document.getElementById("confirm-cancel");

        // Clone to remove old listeners
        const newConfirm = confirmBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(newConfirm, confirmBtn);
        const newCancel = cancelBtn.cloneNode(true);
        cancelBtn.parentNode.replaceChild(newCancel, cancelBtn);

        newConfirm.addEventListener("click", onConfirm);
        newCancel.addEventListener("click", closeConfirmModal);
    }

    // ---- TAB SWITCHING ----
    document.querySelectorAll(".nav-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
            currentTab = btn.dataset.tab;
            document.getElementById(currentTab + "-tab").classList.add("active");
            if (currentTab === "transactions") {
                lastSeenTxCount = transactions.length;
                updateTxBadge();
            }
            renderCurrentTab();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    });

    // ---- ROSTER VIEW TOGGLE ----
    document.querySelectorAll(".view-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".view-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            rosterView = btn.dataset.view;
            renderRoster();
        });
    });

    // ---- SEARCH & FILTER LISTENERS ----
    document.getElementById("search-input").addEventListener("input", renderCurrentTab);
    document.getElementById("position-filter").addEventListener("change", renderCurrentTab);
    document.getElementById("sort-select").addEventListener("change", renderCurrentTab);

    // ---- MODAL OVERLAY CLOSE ----
    document.querySelectorAll(".modal-overlay").forEach((overlay) => {
        overlay.addEventListener("click", () => {
            document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
        });
    });

    document.querySelectorAll(".modal-close").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
        });
    });

    // ---- PROSPECT SCOUTING MODAL ----
    function openProspectModal(name) {
        const prospect = draftProspects.find(p => p.name === name);
        if (!prospect) return;

        const modal = document.getElementById("player-modal");
        const body = document.getElementById("modal-body");

        // Generate strengths/weaknesses based on OVR and position
        const strengths = [];
        const weaknesses = [];

        if (prospect.ovr >= 83) strengths.push("Elite talent ceiling");
        if (prospect.ovr >= 80) strengths.push("Day-one starter potential");
        else if (prospect.ovr >= 75) strengths.push("Solid starter potential");
        else strengths.push("Developmental upside");

        // Position-specific analysis
        const posAnalysis = {
            QB: { str: ["Arm talent", "Decision making"], weak: ["Pocket awareness under pressure"] },
            RB: { str: ["Vision and patience", "Contact balance"], weak: ["Pass protection consistency"] },
            WR: { str: ["Route precision", "Catch radius"], weak: ["Contested catch situations"] },
            TE: { str: ["Receiving versatility", "Blocking effort"], weak: ["Route tree development"] },
            OL: { str: ["Anchor strength", "Football IQ"], weak: ["Lateral movement speed"] },
            EDGE: { str: ["Explosive first step", "Bend and flexibility"], weak: ["Counter move repertoire"] },
            DL: { str: ["Power at the point of attack", "Gap discipline"], weak: ["Pass-rush moves need development"] },
            LB: { str: ["Range and pursuit angles", "Tackling reliability"], weak: ["Man coverage skills"] },
            CB: { str: ["Ball skills", "Recovery speed"], weak: ["Physical receivers at the catch point"] },
            S: { str: ["Range in coverage", "Instincts and anticipation"], weak: ["Consistency in run support"] },
            K: { str: ["Leg strength", "Clutch kicking"], weak: ["Distance accuracy"] },
            P: { str: ["Hang time", "Directional punting"], weak: ["Consistency in adverse conditions"] },
        };

        const pa = posAnalysis[prospect.pos] || { str: ["Athletic traits"], weak: ["Experience"] };
        strengths.push(...pa.str);
        weaknesses.push(...pa.weak);

        if (prospect.age <= 21) strengths.push("Young with room to grow");
        if (prospect.age >= 24) weaknesses.push("Older for draft class");

        // Determine team fit
        const posCount = roster.filter(p => p.pos === prospect.pos).length;
        const idealCounts = { QB:2, RB:3, WR:5, TE:2, OL:8, EDGE:4, DL:4, LB:3, CB:5, S:4, K:1, P:1 };
        const ideal = idealCounts[prospect.pos] || 2;
        let fitLevel, fitText;
        if (posCount === 0) { fitLevel = "perfect"; fitText = "PERFECT FIT — No players at this position"; }
        else if (posCount < ideal) { fitLevel = "great"; fitText = `GREAT FIT — Need depth (${posCount}/${ideal})`; }
        else { fitLevel = "luxury"; fitText = `LUXURY PICK — Position is filled (${posCount}/${ideal})`; }

        body.innerHTML = `
            <div class="modal-player-header">
                <div class="modal-player-ovr ${getOvrClass(prospect.ovr)}">${prospect.ovr}</div>
                <div>
                    <div class="modal-player-name">${prospect.name}</div>
                    <div class="modal-player-pos-age">${prospect.pos} • ${prospect.college} • Age: ${prospect.age}</div>
                </div>
            </div>
            <div class="scout-report">
                <div class="scout-section">
                    <div class="scout-label">SCOUTING REPORT</div>
                    <p class="scout-desc">${prospect.description}</p>
                </div>
                <div class="scout-columns">
                    <div class="scout-col">
                        <div class="scout-col-title scout-strengths-title">STRENGTHS</div>
                        ${strengths.map(s => `<div class="scout-item scout-strength">+ ${s}</div>`).join("")}
                    </div>
                    <div class="scout-col">
                        <div class="scout-col-title scout-weaknesses-title">WEAKNESSES</div>
                        ${weaknesses.map(w => `<div class="scout-item scout-weakness">- ${w}</div>`).join("")}
                    </div>
                </div>
                <div class="scout-fit fit-${fitLevel}">
                    <span class="scout-fit-label">TEAM FIT:</span> ${fitText}
                </div>
                <div class="modal-section">
                    <div class="modal-section-title">Rookie Contract</div>
                    <div class="contract-grid">
                        <div class="contract-item">
                            <div class="label">Total Value</div>
                            <div class="value">${formatMoneyFull(prospect.rookieContract.total)}</div>
                        </div>
                        <div class="contract-item">
                            <div class="label">AAV / Cap Hit</div>
                            <div class="value green">${formatMoneyFull(prospect.rookieContract.aav)}</div>
                        </div>
                        <div class="contract-item">
                            <div class="label">Signing Bonus</div>
                            <div class="value">${formatMoneyFull(prospect.rookieContract.signingBonus)}</div>
                        </div>
                        <div class="contract-item">
                            <div class="label">Years</div>
                            <div class="value">${prospect.rookieContract.years}</div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="modal-actions">
                <button class="btn btn-cancel" onclick="window.app.closeModal()">Close</button>
                ${draftPhase === "giants-pick" ? `<button class="btn btn-confirm" onclick="window.app.closeModal(); window.app.draftPlayerInSim('${esc(prospect.name)}')">🎓 Draft Player</button>` : ''}
            </div>`;

        modal.classList.remove("hidden");
    }

    // ---- PLAYER COMPARISON ----
    function addToCompare(name) {
        // Find from roster OR freeAgents
        let player = roster.find(p => p.name === name) || freeAgents.find(p => p.name === name);
        if (!player) return;

        if (compareSlots.includes(name)) {
            showToast("Player already in comparison.", "error");
            return;
        }

        if (compareSlots.length >= 2) {
            compareSlots.shift(); // remove oldest
        }
        compareSlots.push(name);

        if (compareSlots.length === 2) {
            closeModal();
            showCompareModal();
        } else {
            showToast(`${name} added to compare. Select another player.`, "info");
            closeModal();
        }
    }

    function clearCompare() {
        compareSlots = [];
        document.getElementById("player-modal").classList.add("hidden");
    }

    function showCompareModal() {
        const p1 = roster.find(p => p.name === compareSlots[0]) || freeAgents.find(p => p.name === compareSlots[0]);
        const p2 = roster.find(p => p.name === compareSlots[1]) || freeAgents.find(p => p.name === compareSlots[1]);
        if (!p1 || !p2) return;

        const modal = document.getElementById("player-modal");
        const body = document.getElementById("modal-body");

        const cap1 = p1.capHit || p1.predictedAAV || 0;
        const cap2 = p2.capHit || p2.predictedAAV || 0;

        const rows = [
            { label: "OVR", v1: p1.ovr, v2: p2.ovr, higher: "better" },
            { label: "Age", v1: p1.age, v2: p2.age, higher: "worse" },
            { label: "Cap Hit", v1: formatMoney(cap1), v2: formatMoney(cap2), raw1: cap1, raw2: cap2, higher: "worse" },
            { label: "Years Left", v1: p1.yearsLeft || p1.predictedYears || "—", v2: p2.yearsLeft || p2.predictedYears || "—" },
            { label: "Dead Cap", v1: p1.deadCap ? formatMoney(p1.deadCap) : "—", v2: p2.deadCap ? formatMoney(p2.deadCap) : "—" },
        ];

        let rowsHtml = rows.map(r => {
            let cls1 = "", cls2 = "";
            if (r.higher && typeof r.v1 === "number" && typeof r.v2 === "number") {
                const raw1 = r.raw1 !== undefined ? r.raw1 : r.v1;
                const raw2 = r.raw2 !== undefined ? r.raw2 : r.v2;
                if (raw1 !== raw2) {
                    const betterIsHigher = r.higher === "better";
                    cls1 = (betterIsHigher ? raw1 > raw2 : raw1 < raw2) ? "cmp-win" : "cmp-lose";
                    cls2 = (betterIsHigher ? raw2 > raw1 : raw2 < raw1) ? "cmp-win" : "cmp-lose";
                }
            }
            return `<div class="cmp-row">
                <span class="cmp-val ${cls1}">${r.v1}</span>
                <span class="cmp-label">${r.label}</span>
                <span class="cmp-val ${cls2}">${r.v2}</span>
            </div>`;
        }).join("");

        body.innerHTML = `
            <div class="compare-header">
                <div class="cmp-player">
                    <div class="player-ovr ${getOvrClass(p1.ovr)}" style="width:48px;height:48px;font-size:20px;">${p1.ovr}</div>
                    <div class="cmp-player-name">${p1.name}</div>
                    <div class="cmp-player-pos">${p1.pos} • Age ${p1.age}</div>
                </div>
                <div class="cmp-vs">VS</div>
                <div class="cmp-player">
                    <div class="player-ovr ${getOvrClass(p2.ovr)}" style="width:48px;height:48px;font-size:20px;">${p2.ovr}</div>
                    <div class="cmp-player-name">${p2.name}</div>
                    <div class="cmp-player-pos">${p2.pos} • Age ${p2.age}</div>
                </div>
            </div>
            <div class="cmp-table">${rowsHtml}</div>
            <div class="modal-actions">
                <button class="btn btn-cancel" onclick="window.app.clearCompare()">Close</button>
            </div>`;

        modal.classList.remove("hidden");
    }

    // ---- KEYBOARD SHORTCUTS ----
    document.addEventListener("keydown", (e) => {
        // Escape = close any open modal
        if (e.key === "Escape") {
            document.querySelectorAll(".modal").forEach(m => m.classList.add("hidden"));
            compareSlots = [];
        }
        // Ctrl+Z / Cmd+Z = undo
        if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
            if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
            e.preventDefault();
            undoLastTransaction();
        }
    });

    // ---- EXPORT ROSTER ----
    function exportRoster() {
        const lines = [];
        lines.push("═══════════════════════════════════════════");
        lines.push("         NY GIANTS 2026 OFFSEASON          ");
        lines.push("═══════════════════════════════════════════");
        lines.push("");
        lines.push(`Cap: ${formatMoney(getCapUsed())} used / ${formatMoney(SALARY_CAP)} total`);
        lines.push(`Space: ${formatMoney(getCapSpace())} | Dead: ${formatMoney(deadMoney)}`);
        lines.push(`Roster: ${roster.length} players | Transactions: ${transactions.length}`);
        lines.push("");

        const groups = ["QB","RB","WR","TE","OL","EDGE","DL","LB","CB","S","K","P","LS"];
        groups.forEach(pos => {
            const players = roster.filter(p => p.pos === pos).sort((a, b) => b.ovr - a.ovr);
            if (players.length === 0) return;
            lines.push(`── ${pos} ──`);
            players.forEach(p => {
                const pad = p.name.padEnd(22);
                lines.push(`  ${pad} ${String(p.ovr).padStart(2)} OVR  ${formatMoney(p.capHit).padStart(8)}`);
            });
            lines.push("");
        });

        if (transactions.length > 0) {
            lines.push("── TRANSACTIONS ──");
            transactions.forEach(tx => {
                const clean = tx.text.replace(/<[^>]*>/g, "");
                lines.push(`  ${tx.time} | ${clean} (${tx.money})`);
            });
            lines.push("");
        }

        // Draft class
        const giantsDraftPicks = draftHistory.filter(d => d.isGiants);
        if (giantsDraftPicks.length > 0) {
            lines.push("── DRAFT CLASS ──");
            giantsDraftPicks.forEach(d => {
                lines.push(`  Rd ${d.round}, #${d.overall}: ${d.player.name} (${d.player.pos}, ${d.player.college})`);
            });
            lines.push("");
        }

        lines.push("Generated by NY Giants GM Simulator");

        const text = lines.join("\n");

        // Try clipboard first, fallback to download
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                showToast("Roster copied to clipboard!", "info");
            });
        } else {
            const blob = new Blob([text], { type: "text/plain" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "giants-roster-2026.txt";
            a.click();
            URL.revokeObjectURL(url);
            showToast("Roster downloaded!", "info");
        }
    }

    // ---- EXPOSE API ----
    window.app = {
        openPlayerModal,
        cutPlayer,
        tradePlayer,
        signFreeAgent,
        draftPlayerInSim,
        startDraft,
        skipToGiantsPick,
        closeModal,
        resetGame,
        undoLastTransaction,
        restructureContract,
        exportRoster,
        setTxFilter,
        addToCompare,
        clearCompare,
        openProspectModal,
        setSimSpeed,
        restartDraft,
    };

    // ---- INITIAL RENDER ----
    renderCurrentTab();

})();
