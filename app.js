/**
 * TimeSync Pro - Main Application Logic Script Engine
 * High-performance vanilla implementation using native ECMAScript Internationalization API (Intl)
 */

const globalCityRegistry = [
    { name: "Islamabad", zone: "Asia/Karachi", country: "Pakistan", currency: "PKR", rate: 278.4 },
    { name: "London", zone: "Europe/London", country: "United Kingdom", currency: "GBP", rate: 0.79 },
    { name: "New York", zone: "America/New_York", country: "United States", currency: "USD", rate: 1.00 },
    { name: "Tokyo", zone: "Asia/Tokyo", country: "Japan", currency: "JPY", rate: 156.2 },
    { name: "Dubai", zone: "Asia/Dubai", country: "United Arab Emirates", currency: "AED", rate: 3.67 },
    { name: "Sydney", zone: "Australia/Sydney", country: "Australia", currency: "AUD", rate: 1.51 },
    { name: "Singapore", zone: "Asia/Singapore", country: "Singapore", currency: "SGD", rate: 1.35 },
    { name: "Paris", zone: "Europe/Paris", country: "France", currency: "EUR", rate: 0.92 },
    { name: "Riyadh", zone: "Asia/Riyadh", country: "Saudi Arabia", currency: "SAR", rate: 3.75 },
    { name: "Los Angeles", zone: "America/Los_Angeles", country: "United States", currency: "USD", rate: 1.00 }
];

const popularHubTags = ["Islamabad", "London", "New York", "Tokyo", "Dubai"];

let appState = {
    trackedCities: [],
    isLiveMode: true,
    anchorTimeDate: new Date()
};

// DOM Query Selectors Elements Hooks
const localZoneElement = document.getElementById('local-zone');
const localClockElement = document.getElementById('local-clock');
const searchInputElement = document.getElementById('city-search');
const searchResultsDropdown = document.getElementById('search-results');
const popularHubsContainer = document.getElementById('popular-hubs');
const trackedCitiesContainer = document.getElementById('tracked-cities-container');
const timelinePlannerContainer = document.getElementById('planner-timeline-container');
const timelineScrubberRange = document.getElementById('time-slider');
const resetLiveTimeButton = document.getElementById('reset-time-btn');
const inputEventDate = document.getElementById('event-date');
const inputEventTime = document.getElementById('event-time');
const metricActiveCount = document.getElementById('metric-active-count');
const metricOverlapScore = document.getElementById('metric-overlap-score');

window.addEventListener('DOMContentLoaded', () => {
    gsap.to("body", { opacity: 1, duration: 0.6, ease: "power2.out" });
    
    detectClientLocalSettings();
    initializePopularFastTags();
    loadPersistedUserMetrics();
    syncScrubberVisualState(appState.anchorTimeDate);
    initializeEventDateTimeInputs();
    attachEventInteractionsListeners();
    
    setInterval(() => {
        if (appState.isLiveMode) {
            appState.anchorTimeDate = new Date();
            syncScrubberVisualState(appState.anchorTimeDate);
            syncInputEventValues(appState.anchorTimeDate);
            executeInterfaceRenderPipeline();
        } else {
            updateIsolatedLocalClock();
        }
    }, 1000);
});

function detectClientLocalSettings() {
    try {
        const discoveredZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        localZoneElement.innerText = discoveredZone;
    } catch (err) {
        localZoneElement.innerText = "UTC/GMT Absolute";
    }
}

function initializePopularFastTags() {
    popularHubsContainer.innerHTML = popularHubTags.map(tagName => {
        return `<button data-city="${tagName}" class="text-[11px] font-semibold bg-slate-900 hover:bg-indigo-600/20 hover:text-indigo-400 border border-slate-800 hover:border-indigo-500/30 px-3 py-1.5 rounded-xl text-slate-400 transition-all cursor-pointer">${tagName}</button>`;
    }).join('');
}

function initializeEventDateTimeInputs() {
    const formatPadding = (n) => String(n).padStart(2, '0');
    const d = appState.anchorTimeDate;
    inputEventDate.value = `${d.getFullYear()}-${formatPadding(d.getMonth() + 1)}-${formatPadding(d.getDate())}`;
    inputEventTime.value = `${formatPadding(d.getHours())}:${formatPadding(d.getMinutes())}`;
}

function syncInputEventValues(dateObj) {
    const formatPadding = (n) => String(n).padStart(2, '0');
    inputEventDate.value = `${dateObj.getFullYear()}-${formatPadding(dateObj.getMonth() + 1)}-${formatPadding(dateObj.getDate())}`;
    inputEventTime.value = `${formatPadding(dateObj.getHours())}:${formatPadding(dateObj.getMinutes())}`;
}

function loadPersistedUserMetrics() {
    try {
        const storedData = localStorage.getItem('timesync_saved_destinations');
        if (storedData) {
            appState.trackedCities = JSON.parse(storedData);
        } else {
            appState.trackedCities = [
                { name: "Islamabad", zone: "Asia/Karachi", country: "Pakistan", currency: "PKR", rate: 278.4 },
                { name: "London", zone: "Europe/London", country: "United Kingdom", currency: "GBP", rate: 0.79 },
                { name: "New York", zone: "America/New_York", country: "United States", currency: "USD", rate: 1.00 }
            ];
        }
        executeInterfaceRenderPipeline();
    } catch (e) {
        console.warn("Storage runtime error.");
    }
}

function saveCurrentStateToLocalStorage() {
    try {
        localStorage.setItem('timesync_saved_destinations', JSON.stringify(appState.trackedCities));
    } catch (e) {}
}

function syncScrubberVisualState(dateObj) {
    const compositeMinutesValue = (dateObj.getHours() * 60) + dateObj.getMinutes();
    timelineScrubberRange.value = compositeMinutesValue;
}

function executeInterfaceRenderPipeline() {
    updateIsolatedLocalClock();
    renderMainTrackerDashboard();
    renderMultiMeetingMatrixTimeline();
    calculateGlobalAnalytics();
}

function updateIsolatedLocalClock() {
    const now = new Date();
    const opts = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false };
    const localizedString = new Intl.DateTimeFormat('en-US', opts).format(now);
    
    const tokenizedParts = localizedString.split(':');
    if(tokenizedParts.length === 3) {
        localClockElement.innerHTML = `${tokenizedParts[0]}<span class="colon-blink">:</span>${tokenizedParts[1]}<span class="colon-blink">:</span>${tokenizedParts[2]}`;
    }
}

function evalAstronomicalHourTheme(hourIndex) {
    if (hourIndex >= 5 && hourIndex < 8) return { cssGradient: 'bg-gradient-sunrise', iconTag: 'fa-cloud-sun', headerTag: 'Sunrise' };
    if (hourIndex >= 8 && hourIndex < 17) return { cssGradient: 'bg-gradient-day', iconTag: 'fa-sun', headerTag: 'Core Day' };
    if (hourIndex >= 17 && hourIndex < 19) return { cssGradient: 'bg-gradient-sunset', iconTag: 'fa-cloud-moon', headerTag: 'Sunset' };
    return { cssGradient: 'bg-gradient-night', iconTag: 'fa-moon', headerTag: 'Nighttime' };
}

function calculateHourDifferentialText(targetZoneString) {
    try {
        const localZoneString = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const formattingOptions = { year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false };
        
        const locString = appState.anchorTimeDate.toLocaleString('en-US', { ...formattingOptions, timeZone: localZoneString });
        const tarString = appState.anchorTimeDate.toLocaleString('en-US', { ...formattingOptions, timeZone: targetZoneString });
        
        const parseDateLocal = new Date(locString);
        const parseDateTarget = new Date(tarString);
        
        const calculativeTimeDeltaMs = parseDateTarget - parseDateLocal;
        const relativeHourDifference = Math.round(calculativeTimeDeltaMs / (1000 * 60 * 60));
        
        if (relativeHourDifference === 0) return "Same time";
        return relativeHourDifference > 0 ? `${relativeHourDifference} hrs ahead` : `${Math.abs(relativeHourDifference)} hrs behind`;
    } catch (err) {
        return "Calculated";
    }
}

function checkDaylightSavingStatus(targetZoneString, baseDate) {
    try {
        const dateSampleJan = new Date(baseDate.getFullYear(), 0, 1);
        const dateSampleJul = new Date(baseDate.getFullYear(), 6, 1);
        
        const extractOffsetJan = getSpecificZoneRawOffsetMinutes(targetZoneString, dateSampleJan);
        const extractOffsetJul = getSpecificZoneRawOffsetMinutes(targetZoneString, dateSampleJul);
        const extractOffsetCurrent = getSpecificZoneRawOffsetMinutes(targetZoneString, baseDate);
        
        const systemHasDSTCapabilities = extractOffsetJan !== extractOffsetJul;
        const isCurrentlyInDSTShift = systemHasDSTCapabilities && extractOffsetCurrent === Math.max(extractOffsetJan, extractOffsetJul);
        
        return isCurrentlyInDSTShift ? "DST Active" : "Standard";
    } catch (e) {
        return "Standard";
    }
}

function getSpecificZoneRawOffsetMinutes(zoneName, dateObject) {
    const cleanString = dateObject.toLocaleString('en-US', { timeZone: zoneName, timeZoneName: 'longOffset' });
    const extractionMatch = cleanString.match(/GMT([+-]\d+):?(\d+)?/);
    if (!extractionMatch) return 0;
    const signOperator = extractionMatch[1][0] === '+' ? 1 : -1;
    const extractedHours = parseInt(extractionMatch[1].substring(1));
    const extractedMinutes = extractionMatch[2] ? parseInt(extractionMatch[2]) : 0;
    return signOperator * ((extractedHours * 60) + extractedMinutes);
}

function renderMainTrackerDashboard() {
    if (appState.trackedCities.length === 0) {
        trackedCitiesContainer.innerHTML = `
            <div class="glass-panel p-10 rounded-3xl text-center text-slate-500 border border-dashed border-slate-800">
                <i class="fa-solid fa-map-location-dot text-4xl mb-3 block text-slate-700 animate-pulse"></i>
                <span class="text-sm font-medium">Monitoring matrix empty. Search and add destinations.</span>
            </div>`;
        return;
    }

    let compiledHtmlOutput = '';

    appState.trackedCities.forEach((cityNode, elementIndex) => {
        try {
            const formattingStructureOptions = {
                timeZone: cityNode.zone, hour: '2-digit', minute: '2-digit', hour12: true,
                weekday: 'short', month: 'short', day: 'numeric'
            };

            const internationalFormattEngine = new Intl.DateTimeFormat('en-US', formattingStructureOptions);
            const dataTokenParts = internationalFormattEngine.formatToParts(appState.anchorTimeDate);

            const displayWeekday = dataTokenParts.find(p => p.type === 'weekday').value;
            const displayMonth = dataTokenParts.find(p => p.type === 'month').value;
            const displayDay = dataTokenParts.find(p => p.type === 'day').value;
            const displayHour = dataTokenParts.find(p => p.type === 'hour').value;
            const displayMinute = dataTokenParts.find(p => p.type === 'minute').value;
            const displayPeriod = dataTokenParts.find(p => p.type === 'dayPeriod').value;

            const numerical24HourOption = { timeZone: cityNode.zone, hour: '2-digit', hour12: false };
            const processingRaw24HourValue = parseInt(new Intl.DateTimeFormat('en-US', numerical24HourOption).format(appState.anchorTimeDate));

            const environmentThemeModel = evalAstronomicalHourTheme(processingRaw24HourValue);
            const calculatedTimeDeltaMessage = calculateHourDifferentialText(cityNode.zone);
            const operationalDSTFlag = checkDaylightSavingStatus(cityNode.zone, appState.anchorTimeDate);

            compiledHtmlOutput += `
                <div class="glass-panel p-5 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-5 relative overflow-hidden card-enter-active">
                    <div class="absolute -top-2 -right-2 w-28 h-full opacity-[0.03] flex items-center justify-center text-7xl pointer-events-none">
                        <i class="fa-solid ${environmentThemeModel.iconTag}"></i>
                    </div>
                    
                    <div class="flex flex-col sm:flex-row sm:items-center gap-4 w-full md:w-auto">
                        <div class="flex items-center gap-4">
                            <div class="${environmentThemeModel.cssGradient} w-12 h-12 rounded-2xl flex items-center justify-center text-white text-base shadow-lg transition-transform duration-500 hover:rotate-12 flex-shrink-0">
                                <i class="fa-solid ${environmentThemeModel.iconTag}"></i>
                            </div>
                            <div>
                                <div class="flex items-center flex-wrap gap-2">
                                    <h3 class="text-base font-bold text-white tracking-tight">${cityNode.name}</h3>
                                    <span class="text-[9px] font-bold uppercase tracking-wider bg-slate-900/80 text-slate-400 border border-slate-800 px-2 py-0.5 rounded-md">${environmentThemeModel.headerTag}</span>
                                    <span class="text-[9px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.5 rounded-md">${operationalDSTFlag}</span>
                                </div>
                                <p class="text-xs text-slate-400 mt-0.5">${cityNode.country} &bull; <span class="text-indigo-400 font-medium">${calculatedTimeDeltaMessage}</span></p>
                            </div>
                        </div>
                        <div class="text-xs bg-slate-950/60 border border-slate-800/80 px-3 py-1.5 rounded-xl text-slate-400 font-mono self-start sm:self-auto flex items-center gap-2">
                            <i class="fa-solid fa-coins text-amber-500"></i>
                            <span>1 USD = <strong>${cityNode.rate} ${cityNode.currency}</strong></span>
                        </div>
                    </div>

                    <div class="flex items-center justify-between w-full md:w-auto md:justify-end gap-6 border-t border-slate-800/60 md:border-none pt-3 md:pt-0">
                        <div class="text-left md:text-right">
                            <div class="text-2xl font-black tracking-tight text-white">${displayHour}:${displayMinute} <span class="text-xs font-bold uppercase text-slate-500">${displayPeriod}</span></div>
                            <div class="text-[11px] text-slate-500 font-semibold tracking-wide">${displayWeekday}, ${displayMonth} ${displayDay}</div>
                        </div>
                        <button data-remove-index="${elementIndex}" class="text-slate-600 hover:text-rose-400 p-2.5 rounded-xl hover:bg-rose-500/10 border border-transparent hover:border-rose-500/10 transition-all cursor-pointer">
                            <i class="fa-solid fa-trash-can text-xs"></i>
                        </button>
                    </div>
                </div>
            `;
        } catch (err) {
            console.error(err);
        }
    });

    trackedCitiesContainer.innerHTML = compiledHtmlOutput;
}

function renderMultiMeetingMatrixTimeline() {
    if (appState.trackedCities.length === 0) {
        timelinePlannerContainer.innerHTML = `<p class="text-xs text-slate-500 text-center py-6 font-medium">No targets mapped.</p>`;
        return;
    }

    let alignmentTimelineCompiledHtml = '';

    appState.trackedCities.forEach((cityNode) => {
        try {
            const currentZoneNumerical24Option = { timeZone: cityNode.zone, hour: '2-digit', hour12: false };
            const runningCurrentTargetHour = parseInt(new Intl.DateTimeFormat('en-US', currentZoneNumerical24Option).format(appState.anchorTimeDate));

            // Determine if target zone falls on a weekend date slot relative to core anchor timeline
            const localizedDayString = appState.anchorTimeDate.toLocaleDateString('en-US', { timeZone: cityNode.zone, weekday: 'short' });
            const isWeekendDay = localizedDayString === 'Sat' || localizedDayString === 'Sun';

            let modularTimelineBlocksHtml = '';

            for (let horizontalHourBlock = 0; horizontalHourBlock < 24; horizontalHourBlock++) {
                const blockDisplayMarkerLabel = horizontalHourBlock === 0 ? '12a' : horizontalHourBlock === 12 ? '12p' : horizontalHourBlock > 12 ? (horizontalHourBlock - 12) + 'p' : horizontalHourBlock + 'a';
                const trueTargetHourCalculatedSlot = (runningCurrentTargetHour + (horizontalHourBlock - runningCurrentTargetHour) + 24) % 24;
                
                const isWithinCorporateOverlap = trueTargetHourCalculatedSlot >= 9 && trueTargetHourCalculatedSlot < 17;
                const isCurrentlyActiveAnchorSlot = trueTargetHourCalculatedSlot === runningCurrentTargetHour;

                let stateAppliedCssStylingClasses = "bg-slate-950/60 text-slate-500 border border-slate-900/40";
                
                if (isWeekendDay) {
                    stateAppliedCssStylingClasses = "bg-rose-500/5 text-rose-400 border border-rose-500/10";
                } else if (isWithinCorporateOverlap) {
                    stateAppliedCssStylingClasses = "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium";
                }
                
                if (isCurrentlyActiveAnchorSlot) {
                    stateAppliedCssStylingClasses = isWeekendDay 
                        ? "bg-gradient-to-tr from-rose-600 to-orange-500 text-white font-black ring-2 ring-rose-400 shadow-md scale-105 z-10 border-none"
                        : "bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white font-black ring-2 ring-indigo-400 shadow-md scale-105 z-10 border-none";
                }

                modularTimelineBlocksHtml += `
                    <div class="flex-1 min-w-[38px] h-10 text-[10px] rounded-xl flex flex-col items-center justify-center select-none transition-all duration-300 ${stateAppliedCssStylingClasses}">
                        <span>${blockDisplayMarkerLabel}</span>
                    </div>
                `;
            }

            alignmentTimelineCompiledHtml += `
                <div class="border-b border-slate-900/60 pb-3.5 last:border-none">
                    <div class="flex justify-between items-center mb-2 px-1">
                        <div class="flex items-center gap-2">
                            <span class="text-xs font-bold text-slate-300 tracking-tight">${cityNode.name}</span>
                            ${isWeekendDay ? `<span class="text-[8px] font-extrabold tracking-wider bg-rose-500/20 text-rose-400 px-1.5 py-0.5 rounded uppercase">Weekend Alert</span>` : ''}
                        </div>
                        <span class="text-[10px] font-mono text-slate-500 bg-slate-950/40 px-2 py-0.5 rounded-md border border-slate-900">Current Slot: <strong class="text-slate-300">${runningCurrentTargetHour}:00</strong></span>
                    </div>
                    <div class="timeline-track-scroll gap-1">
                        ${modularTimelineBlocksHtml}
                    </div>
                </div>
            `;
        } catch (e) {}
    });

    timelinePlannerContainer.innerHTML = alignmentTimelineCompiledHtml;
}

function calculateGlobalAnalytics() {
    metricActiveCount.innerText = appState.trackedCities.length;
    
    if(appState.trackedCities.length === 0) {
        metricOverlapScore.innerText = "0%";
        return;
    }

    let dynamicOverlapMatches = 0;
    appState.trackedCities.forEach(city => {
        const option = { timeZone: city.zone, hour: '2-digit', hour12: false };
        const hour = parseInt(new Intl.DateTimeFormat('en-US', option).format(appState.anchorTimeDate));
        const day = appState.anchorTimeDate.toLocaleDateString('en-US', { timeZone: city.zone, weekday: 'short' });
        
        if(hour >= 9 && hour < 17 && day !== 'Sat' && day !== 'Sun') {
            dynamicOverlapMatches++;
        }
    });

    const standardPercentageResult = Math.round((dynamicOverlapMatches / appState.trackedCities.length) * 100);
    metricOverlapScore.innerText = `${standardPercentageResult}%`;
    
    if(standardPercentageResult > 60) {
        metricOverlapScore.className = "text-lg font-black text-emerald-400";
    } else if(standardPercentageResult > 30) {
        metricOverlapScore.className = "text-lg font-black text-amber-400";
    } else {
        metricOverlapScore.className = "text-lg font-black text-rose-400";
    }
}

function attachEventInteractionsListeners() {
    searchInputElement.addEventListener('input', (eventEvent) => {
        const structuralSearchValueQuery = eventEvent.target.value.toLowerCase().trim();
        if (!structuralSearchValueQuery) { searchResultsDropdown.classList.add('hidden'); return; }

        const matchedDatasetFilterResult = globalCityRegistry.filter(entryObject => 
            entryObject.name.toLowerCase().includes(structuralSearchValueQuery) || 
            entryObject.country.toLowerCase().includes(structuralSearchValueQuery)
        );

        if (matchedDatasetFilterResult.length > 0) {
            searchResultsDropdown.innerHTML = matchedDatasetFilterResult.map(cityRecord => `
                <div data-select-city="${cityRecord.name}" class="px-4 py-3 hover:bg-indigo-600/10 border-b border-slate-800/40 last:border-none cursor-pointer flex justify-between items-center transition-colors group">
                    <span class="text-xs font-semibold text-white group-hover:text-indigo-400 transition-colors">${cityRecord.name}</span>
                    <span class="text-[10px] font-medium text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">${cityRecord.country}</span>
                </div>
            `).join('');
            searchResultsDropdown.classList.remove('hidden');
        } else {
            searchResultsDropdown.innerHTML = `<div class="px-4 py-3.5 text-xs text-slate-500 font-medium italic">No matches detected</div>`;
            searchResultsDropdown.classList.remove('hidden');
        }
    });

    searchResultsDropdown.addEventListener('click', (ev) => {
        const itemRowTarget = ev.target.closest('[data-select-city]');
        if (itemRowTarget) {
            const cityNameKey = itemRowTarget.getAttribute('data-select-city');
            appendDestinationToTrackStack(cityNameKey);
            searchInputElement.value = '';
            searchResultsDropdown.classList.add('hidden');
        }
    });

    document.addEventListener('click', (clickBoundaryEvent) => {
        if (!searchInputElement.contains(clickBoundaryEvent.target) && !searchResultsDropdown.contains(clickBoundaryEvent.target)) {
            searchResultsDropdown.classList.add('hidden');
        }
    });

    popularHubsContainer.addEventListener('click', (e) => {
        const operationalBtn = e.target.closest('[data-city]');
        if (operationalBtn) {
            appendDestinationToTrackStack(operationalBtn.getAttribute('data-city'));
        }
    });

    timelineScrubberRange.addEventListener('input', (rangeEvent) => {
        appState.isLiveMode = false;
        const cumulativeSliderMinutes = parseInt(rangeEvent.target.value);
        
        const sliderTargetHours = Math.floor(cumulativeSliderMinutes / 60);
        const sliderTargetMinutes = cumulativeSliderMinutes % 60;
        
        const transientModifiedDateNode = new Date();
        transientModifiedDateNode.setHours(sliderTargetHours, sliderTargetMinutes, 0, 0);
        
        appState.anchorTimeDate = transientModifiedDateNode;
        syncInputEventValues(appState.anchorTimeDate);
        executeInterfaceRenderPipeline();
    });

    const handleManualEventDateSyncChange = () => {
        appState.isLiveMode = false;
        const tokenDate = inputEventDate.value.split('-');
        const tokenTime = inputEventTime.value.split(':');
        
        if(tokenDate.length === 3 && tokenTime.length >= 2) {
            const newlyConstructedAnchorDate = new Date(
                parseInt(tokenDate[0]),
                parseInt(tokenDate[1]) - 1,
                parseInt(tokenDate[2]),
                parseInt(tokenTime[0]),
                parseInt(tokenTime[1]),
                0, 0
            );
            appState.anchorTimeDate = newlyConstructedAnchorDate;
            syncScrubberVisualState(appState.anchorTimeDate);
            executeInterfaceRenderPipeline();
        }
    };

    inputEventDate.addEventListener('change', handleManualEventDateSyncChange);
    inputEventTime.addEventListener('change', handleManualEventDateSyncChange);

    resetLiveTimeButton.addEventListener('click', () => {
        appState.isLiveMode = true;
        appState.anchorTimeDate = new Date();
        syncScrubberVisualState(appState.anchorTimeDate);
        syncInputEventValues(appState.anchorTimeDate);
        executeInterfaceRenderPipeline();
        gsap.fromTo(resetLiveTimeButton, { scale: 0.92 }, { scale: 1, duration: 0.3, ease: "back.out(2)" });
    });

    trackedCitiesContainer.addEventListener('click', (eventClickCapture) => {
        const targetedRemovalButtonNode = eventClickCapture.target.closest('[data-remove-index]');
        if (targetedRemovalButtonNode) {
            const processingIndexKey = parseInt(targetedRemovalButtonNode.getAttribute('data-remove-index'));
            const activeCardRowElement = targetedRemovalButtonNode.closest('.glass-panel');
            
            gsap.to(activeCardRowElement, {
                opacity: 0, x: 40, duration: 0.35, ease: "power2.in",
                onComplete: () => {
                    appState.trackedCities.splice(processingIndexKey, 1);
                    saveCurrentStateToLocalStorage();
                    executeInterfaceRenderPipeline();
                }
            });
        }
    });
}

function appendDestinationToTrackStack(cityName) {
    const identifiedRegistryObject = globalCityRegistry.find(item => item.name.toLowerCase() === cityName.toLowerCase());
    if (identifiedRegistryObject) {
        const nodeTargetAlreadyPresent = appState.trackedCities.some(activeTrackedNode => activeTrackedNode.zone === identifiedRegistryObject.zone);
        if (!nodeTargetAlreadyPresent) {
            appState.trackedCities.push(identifiedRegistryObject);
            saveCurrentStateToLocalStorage();
            executeInterfaceRenderPipeline();
        }
    }
}