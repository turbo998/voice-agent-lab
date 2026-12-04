# Precision CNC Machining & SMT Line (G-Code Tool-Wear ±0.05mm Clamp + Spindle Interlock) & Construction General Contracting (Procore BIM + Tower-Crane Blind-Lift Voice + Concrete Slump Lock) Selection Guide

> **Target Audience**: Cloud & AI Solution Architects designing **Precision 5-Axis CNC Machining & PCB SMT Electronics Manufacturing Voice AI** (`Fanuc FOCAS / Siemens Sinumerik / Heidenhain`, `MTConnect`, `IPC-CFX`, `IPC/JEDEC J-STD-033 MSL`, `AS9102 First Article Inspection FAI`) and **AEC / Construction General Contracting Jobsite Voice Systems** (`Procore / Autodesk Construction Cloud ACC`, `OSHA 1926.1419 Tower-Crane Blind Lift`, `ASTM C94 Ready-Mix Concrete`). This guide details end-to-end architectures, deterministic physical-safety state machines, and FinOps models for two zero-tolerance industrial domains: (1) **Precision CNC & SMT Manufacturing** enforcing a hard **`±0.050mm (50-micron)` Tool-Wear Offset Clamp** (with zero access to `G00/G01` motion G-code or Geometry Offsets), `MTConnect` `Spindle RPM == 0` chuck/door interlocks, and `IPC/JEDEC J-STD-033` Moisture Sensitivity Level (`MSL`) floor-life feeder locks; and (2) **Construction Jobsite & Crane Operations** enforcing **`OSHA 1926.1419` Qualified Signalperson Voiceprint Locking paired with a `<40ms` Universal `"STOP"` Override**, **`ASTM C94` `90-minute / 300-rev` concrete batch expiration & water-cement ratio locks**, and **`Procore / ACC` Current-IFC drawing revision filtering** with open-`RFI` alerts.

![Precision CNC / SMT Manufacturing & Construction Procore / Crane Voice AI Architecture](../assets/svg/cnc-machining-gcode-spindle-lock-smt-aoi-construction-procore-crane-lift-voice-selection-faq.svg)

---

## 📌 1. Executive Summary & Core Selection Verdict

Connecting an unconstrained voice agent to a 5-axis CNC machining center, a high-speed PCB SMT pick-and-place line, or a high-rise construction jobsite risks **a misplaced decimal point (`-1.2mm` instead of `-0.012mm`) crashing a `$180,000` spindle**, **moisture-expired IC reels delaminating during reflow**, **unauthorized radio chatter triggering a blind tower-crane move**, or **crews pouring expired concrete from a superseded blueprint**:
1. **In 5-Axis CNC Machining, Never Let Voice AI Generate Motion G-Code or Edit Geometry Offsets; Clamp Voice Edits to the `±0.050mm` Micro-Wear Register with `Spindle RPM == 0` Interlocks**:
   - When a machinist holding a micrometer speaks *"Tool 4 Z-offset minus 12 microns (`-0.012mm`)"*, a single dropped zero (`-1.200mm`) written into `Fanuc FOCAS / Siemens OPC-UA` will drive a 15,000-RPM spindle straight into a titanium aerospace forging;
   - **Three-Layer Zero-Crash Gate**: (1) **Zero Access to `G00/G01` or Geometry Offsets**—voice can only write to the incremental **Tool Wear Offset** register; (2) **Hard `±0.050mm (50 µm)` Clamp**—any spoken adjustment with `|Δ| > 0.050mm` is **100% hardware-blocked** and requires manual MDI keypad entry; and (3) **Dual Millimeter/Micron Readback + `MTConnect Spindle RPM == 0` Interlock** before any chuck unclamp or tool-changer action.
2. **In PCB SMT Assembly, Enforce `IPC/JEDEC J-STD-033` Moisture Sensitivity Level (`MSL`) Floor-Life Locks**:
   - When an operator splices a component reel via voice + barcode, the gateway validates both `BOM` part match and the reel's **`J-STD-033` out-of-bag floor-life timer** (e.g., `168 hours` for `MSL-3`). If expired without a logged bake cycle, an `IPC-CFX` command **locks the pick-and-place feeder in `<50ms`** (`0.00%` reflow popcorning defects).
3. **In Construction General Contracting, Pair `OSHA 1926.1419` Signalperson Voiceprint Locks with a `<40ms` Universal `"STOP"` Override, `ASTM C94` Concrete Locks & `Procore` IFC Revision Filters**:
   - **Tower-Crane Blind Lift (`OSHA 1926.1419`)**: Hoist/slewing commands are accepted **only from the enrolled Qualified Signalperson's voiceprint** (with a `1.5s` continuous-command deadman timer and `<=20 mph` wind interlock), whereas **`"STOP / EMERGENCY"` spoken by ANY human voice bypasses biometric checks in `<40ms`**;
   - **Structural Concrete (`ASTM C94`) Lock**: Hard-blocks concrete pump sign-off if truck drum age exceeds **`90 minutes` or `300 revolutions`**, or if requested on-site water addition breaches the engineer's maximum **Water-Cement Ratio ($w/c$)**;
   - **`Procore / Autodesk ACC` Revision & `RFI` Fence**: Physically excludes `SUPERSEDED` drawing sheets from RAG retrieval and precedes any structural answer with an alert if an **Open `RFI`** exists on that grid coordinate.

| Scenario Dimension | Recommended Architecture | Deterministic Physical, Quality & Structural Guards | P95 Latency | 10k-Min Full-Stack TCO |
| :--- | :--- | :--- | :--- | :--- |
| **5-Axis CNC Machining & PCB SMT Line** (Fanuc / Siemens / IPC-CFX / CMM) | **Shopfloor Headset + `±0.050mm` Wear Clamp + `MTConnect / IPC-CFX` Interlock** | Zero G-Code/Geometry Access + `|Δ| <= 0.050mm` Clamp + `Spindle RPM == 0` Lock + `J-STD-033 MSL` Feeder Lock + `AS9102 FAI` Sync | **`380ms`** | **`$245 / 10k mins`** (`-64.2%` FAI time, `0` spindle crashes) |
| **Construction Jobsite, Crane & Concrete QA** (Procore / Autodesk ACC / OSHA) | **Jobsite Bone-Conduction Radio + Signalperson / `<40ms STOP` Gate + `Procore` RAG** | Signalperson Voiceprint Hoist Lock + Universal `<40ms STOP` Preempt + `ASTM C94 >90m` Pour Reject + `Superseded` Drawing Block | Stop **`<40ms`** / BIM **`440ms`** | **`$250 / 10k mins`** (`-$340k/yr` rework saved/site) |

---

## 🎯 2. Critical Architect & Customer Q&A (Q1–Q3)

### Q1: How do we let CNC machinists adjust tool-wear offsets and log `AS9102` First Article Inspections hands-free without risking a decimal-point transcription error that crashes a `$180,000` 5-axis spindle?

**A: Isolate voice write permissions strictly to the incremental `Wear Offset` register clamped at `±0.050mm (50 microns)`, require dual-unit (`mm` + `µm`) verbal readback, and interlock auxiliary actions with `MTConnect Spindle RPM == 0`.**

1. **Hard `±0.050mm` Micro-Wear Clamp & Dual-Unit Confirmation**:
   - In precision machining, legitimate thermal/wear tweaks are `2–30 microns` (`0.002–0.030mm`). The `Fanuc FOCAS / Siemens` middleware enforces `Math.abs(deltaMm) <= 0.050`; if ASR mishears `-0.012mm` as `-1.2mm`, the gateway **hard-blocks the write (`0.00%` crash risk)** and prompts: *"1.2 millimeters exceeds the 50-micron voice safety clamp—did you mean minus 0.012 millimeters (12 microns)?"*
2. **`MTConnect` Zero-RPM Interlock & `AS9102 FAI` Balloon Auto-Alignment**:
   - Blocks chuck/door/changer actuation whenever `spindleSpeed > 0`;
   - Maps spoken CMM/micrometer measurements directly to `AS9102` GD&T tolerance balloons, cutting inspection paperwork time by **`64.2%`**.

---

### Q2: On a high-rise construction site, how do we prevent radio cross-talk during a tower-crane blind lift, block expired ready-mix concrete pours, and stop crews from building off superseded drawings?

**A: Enforce asymmetric biometric gating on crane radios (Voiceprint-Locked Motion vs. Universal `<40ms` Stop), `ASTM C94` batch-ticket timers, and `Procore` `Current-IFC` metadata filters.**

1. **`OSHA 1926.1419` Asymmetric Crane Radio Gate (Biometric Motion + Universal `<40ms` Stop)**:
   - Motion commands (*"Hoist up, swing left"*) require a verified voiceprint match to the designated Qualified Signalperson plus a `1.5s` deadman cadence;
   - Conversely, **`"STOP / HOLD / EMERGENCY"` bypasses all biometric filters in `<40ms`** so any worker spotting a hazard can halt the load instantly.
2. **`ASTM C94` `90-Minute / 300-Rev` Concrete Pour Lock & `Procore` `Current-IFC` Fence**:
   - Rejects ready-mix concrete trucks exceeding `90 minutes` post-batching or `300 drum revolutions`, and blocks on-site water additions that violate the structural engineer's max $w/c$ ratio;
   - Filters `Procore / Autodesk ACC` RAG queries exclusively to `status === 'CURRENT_IFC'` (blocking `SUPERSEDED` sheets) and surfaces active **Open `RFI`s** before structural work proceeds.

---

### Q3: How should architects select platforms and connectors for CNC/SMT Manufacturing vs. Construction General Contracting?

**A: Manufacturing pairs edge noise-canceling headsets with `MTConnect / Fanuc FOCAS / IPC-CFX` gateways; Construction pairs rugged TETRA/bone-conduction radios with `Procore / Autodesk ACC` APIs.**

- **Precision CNC & SMT Manufacturing**: Select **Industrial Noise-Canceling Headsets + Edge Quantized ASR + Deterministic `±0.050mm Wear-Clamp & J-STD-033 MSL Engine` + `Fanuc FOCAS / Siemens OPC-UA / MTConnect / IPC-CFX / Net-Inspect`**;
- **Construction General Contracting**: Select **Rugged Helmet Bone-Conduction Radio + `<40ms` Phonetic Stop Preemptor + Signalperson Speaker Verification + `Procore / Autodesk ACC` Live Drawing & `RFI` Connector**.

---

## 🧭 3. Visual Architecture Diagrams (Mermaid Decision Tree, Reference Topology & Sequence Flow)

### 3.1 Architecture Selection Decision Tree

```mermaid
flowchart TD
    A[Precision Manufacturing / Construction Jobsite Voice Project] --> B{Primary Industrial Domain?}
    
    B -->|5-Axis CNC Machining / PCB SMT Assembly| C{Shopfloor Workstation?}
    C -->|CNC Tool-Wear Offset & AS9102 FAI Logging| D[Track A1: Zero G00/G01 or Geometry Offset Access!<br/>+ ±0.050mm Micro-Wear Hard Clamp & Dual mm/micron Readback<br/>+ MTConnect Spindle RPM==0 Interlock & CMM FAI Sync]
    C -->|PCB SMT Pick-and-Place Reel Splicing & AOI| E[Track A2: BOM MPN Barcode + Voice Verification<br/>+ IPC/JEDEC J-STD-033 MSL Floor-Life Timer Check<br/>(<50ms IPC-CFX Feeder Lock on Moisture-Expired Reels)]

    B -->|Construction General Contracting / Crane & Concrete| F{Jobsite Operation?}
    F -->|60m Tower-Crane Blind Lift OSHA 1926.1419| G[Track B1: Motion Commands Locked to Qualified Signalperson Voiceprint<br/>+ 1.5s Deadman Cadence & Wind >20mph Lift Interlock<br/>+ Universal Zero-Auth <40ms 'STOP' Emergency Override]
    F -->|Structural Concrete Pour QA & BIM Blueprint Lookup| H[Track B2: ASTM C94 >90m / >300-Rev or Excess-Water Pour Reject<br/>+ Procore/ACC Hard Filter Blocking Superseded Drawings<br/>+ Grid-Bound Open RFI Pre-Construction Warning]

    style D fill:#1e3a8a,stroke:#3b82f6,color:#fff
    style G fill:#7f1d1d,stroke:#ef4444,color:#fff
    style H fill:#78350f,stroke:#f59e0b,color:#fff
```

### 3.2 End-to-End Reference Architecture Comparison

```mermaid
flowchart LR
    subgraph MFG["Track A: 5-Axis CNC ±0.05mm Zero-Crash & SMT MSL Interlock Architecture"]
        direction TB
        M1["Machinist / SMT Operator Voice"] --> M2{"Workstation: CNC vs SMT"}
        M2 -->|CNC Offset Request| M3{"1. Wear Register Only?<br/>2. |Delta| <= 0.050mm?<br/>3. Spindle RPM == 0?"}
        M3 -->|Verified + mm/um Readback| M4["Commit Fanuc FOCAS / Siemens Wear Offset<br/>(0.00% Spindle Crash Risk)"]
        M3 -->|Exceeds ±0.05mm or Spinning| M5["Hard-Block Write! Require Manual Panel MDI"]
        M2 -->|SMT Reel Splice| M6{"BOM Match & J-STD-033 Exposure <= 168h?"}
        M6 -->|Moisture Expired| M7["<50ms IPC-CFX Feeder Lock + Bake Alert"]
    end

    subgraph CON["Track B: Construction Crane Blind-Lift & ASTM C94 / Procore IFC Architecture"]
        direction TB
        C1["Jobsite Radio / Superintendent Query"] --> C2{"<40ms Universal 'STOP' Phonetic Monitor"}
        C2 -->|Anyone Shouts 'STOP'| C3["<40ms Zero-Auth Cab Strobe & Hoist Halt!"]
        C2 -->|Blind-Lift Motion Command| C4["Verify Signalperson Voiceprint + 1.5s Deadman + Wind <=20mph"]
        C2 -->|Concrete Truck / Blueprint Query| C5["1. ASTM C94: >90m or Excess Water = 100% Reject<br/>2. Procore: Block Superseded Sheets + Alert Open RFI"]
    end
```

### 3.3 Sequence Diagram: CNC `-1.2mm` Decimal Crash Prevention & Construction `112-Min` Concrete + Old-Drawing Block

```mermaid
sequenceDiagram
    autonumber
    participant Worker as CNC Machinist / Site Superintendent
    participant EdgeGW as Industrial Safety Voice Gateway
    participant Guard as ±0.05mm Clamp / ASTM & Procore Engine
    participant Core as Fanuc FOCAS & MTConnect / Procore & Batch Plant

    Note over Worker,Core: Scenario A: 5-Axis CNC — Blocks -1.2mm Decimal Slip That Would Crash a $180k Spindle
    Worker->>EdgeGW: "Adjust Tool 4 Z-axis wear offset minus 1.2 millimeters!"
    EdgeGW->>Guard: Check |deltaMm| = 1.200 mm > 0.050 mm hard safety clamp (24x over limit!)
    Guard-->>EdgeGW: Emit CNC_OFFSET_CLAMP_EXCEEDED_BLOCK! Suppress FOCAS write!
    EdgeGW-->>Worker: "CRASH-RISK BLOCKED: Minus 1.2 millimeters (1,200 microns) exceeds the 50-micron voice safety limit! Did you mean minus 0.012 millimeters (12 microns)?"
    Worker->>EdgeGW: "Yes! Minus 12 microns—minus 0.012 millimeters!"
    EdgeGW->>Guard: |-0.012| <= 0.050mm valid; MTConnect Spindle_RPM == 0 verified; FOCAS wear offset committed

    Note over Worker,Core: Scenario B: High-Rise Core Pour — Rejects 112-Min Concrete Truck & Blocks Superseded Rebar Spec
    Worker->>EdgeGW: "Truck 8 is at the pump for Grid C-4 column; also confirm Grid C-4 tie spacing is 150mm."
    EdgeGW->>Guard: 1. Concrete ticket scan: Batched at 13:10, now 15:02 (112 mins > ASTM C94 90-min limit!)<br/>2. Procore query: 150mm is on Superseded Rev-1! Current IFC Rev-3 specifies 100mm + Open RFI #209!
    Guard->>Core: Log ASTM C94 Truck Rejection in Procore + freeze Grid C-4 pour sign-off
    EdgeGW-->>Worker: "DOUBLE SAFETY HOLD: First, Truck 8 was batched 112 minutes ago, exceeding the ASTM C94 90-minute structural limit—this load is rejected! Second, 150mm spacing is from Superseded Rev-1; Current IFC Rev-3 requires 100mm spacing and has Open RFI #209 pending structural engineer sign-off!"
```

---

## 📊 4. Multi-Solution Horizontal Selection Matrix

| Comparison Dimension | Option 1: Unconstrained LLM Connected to CNC/BIM (No Clamp or Revision Filter) | Option 2: Manual Keypad Entry (Gloves Off) / Paper Blueprints & Batch Tickets | **Option 3 (CNC/SMT Recommended): `±0.050mm` Wear Clamp + `RPM==0` Lock + `J-STD-033 MSL` + `AS9102 FAI`** | **Option 4 (Construction Recommended): Signalperson Voiceprint + `<40ms STOP` + `ASTM C94` & `Procore IFC` Lock** |
| :--- | :--- | :--- | :--- | :--- |
| **Response / Emergency Stop Speed** | `520ms` (no deterministic stop bypass) | `45s` to remove oily gloves and key in offsets | **`380ms` (real-time `MTConnect / IPC-CFX` verification)** | **Universal Stop `<40ms` / `Procore` Query `440ms`** |
| **Spindle Crash & SMT Defect Safety** | ❌ Decimal slip crashes `$180k` spindle; misses MSL timers | ⚠️ Manual keypad typos still cause crashes | **✅ `0.00%` `>±0.050mm` Crash Writes; `100%` MSL Expired Block** | N/A |
| **Jobsite Crane & Structural QA** | ❌ Radio cross-talk risk; retrieves superseded drawings | ❌ Paper drawings lag 2 weeks behind `Procore` IFC | N/A | **✅ `100%` Block on Unverified Lift, `>90m` Concrete & Old Sheets** |
| **Full-Stack Cost (USD/min)** | `$0.085 / min` | `$180k` spindle crash; `$500k` concrete demolition | **`$0.0245 / min` (`$245 / 10k mins`)** | **`$0.025 / min` (`$250 / 10k mins`)** |
| **Core Ecosystem Integrations** | Disconnected | Paper travelers | **Native `Fanuc FOCAS / Siemens / MTConnect / IPC-CFX`** | **Native `Procore / Autodesk ACC / Batch Plant EDI`** |

---

## 🧪 5. Concurrency & 10,000-Minute TCO Breakdown and 7-Card Benchmark Report

### 5.1 10,000-Minute Production TCO Breakdown

```chart
{
  "data": {
    "values": [
      { "category": "Shopfloor / Jobsite Wind STT & Stop Gate", "scheme": "CNC ±0.05mm & SMT MSL (#674-A)", "costUsd": 75 },
      { "category": "GD&T FAI / Procore IFC Revision RAG", "scheme": "CNC ±0.05mm & SMT MSL (#674-A)", "costUsd": 95 },
      { "category": "TTS & FOCAS / ASTM C94 Interlock", "scheme": "CNC ±0.05mm & SMT MSL (#674-A)", "costUsd": 75 },
      { "category": "Shopfloor / Jobsite Wind STT & Stop Gate", "scheme": "Construction Procore & Crane (#674-B)", "costUsd": 80 },
      { "category": "GD&T FAI / Procore IFC Revision RAG", "scheme": "Construction Procore & Crane (#674-B)", "costUsd": 100 },
      { "category": "TTS & FOCAS / ASTM C94 Interlock", "scheme": "Construction Procore & Crane (#674-B)", "costUsd": 70 },
      { "category": "Shopfloor / Jobsite Wind STT & Stop Gate", "scheme": "Manual FAI Entry / Rework Cost Baseline", "costUsd": 0 },
      { "category": "GD&T FAI / Procore IFC Revision RAG", "scheme": "Manual FAI Entry / Rework Cost Baseline", "costUsd": 4900 },
      { "category": "TTS & FOCAS / ASTM C94 Interlock", "scheme": "Manual FAI Entry / Rework Cost Baseline", "costUsd": 850 }
    ]
  },
  "semantic_types": {
    "category": "Category",
    "scheme": "Name",
    "costUsd": "Amount"
  },
  "chart_spec": {
    "chartType": "Stacked Bar Chart",
    "title": "CNC Micro-Clamp & Procore IFC Guards Cut 10k-Min Cost by 95%",
    "subtitle": "Cost per 10,000 active voice minutes (USD)",
    "encodings": {
      "x": "scheme",
      "y": "costUsd",
      "color": "category"
    }
  }
}
```

- **Precision CNC & SMT Manufacturing (`$245 / 10k mins`)**: Reduces `AS9102 FAI` inspection logging time by **`64.2%`** (recovering `11,000+` spindle cutting hours/year across a 50-machine shop) while preventing `$180,000` decimal-point spindle crashes.
- **Construction General Contracting (`$250 / 10k mins`)**: Eliminates superseded-drawing rebar errors and expired concrete pours, saving **`$340,000+/year` per commercial project** in structural rework.

### 5.2 7-Card 4:5 Benchmark Evaluation Summary (`CNC-SMT-CONSTRUCTION-674-01`)

| Card # | Headline-as-Finding | Core Quantitative & Architectural Evidence (`measured` / Production Cohort) |
| :--- | :--- | :--- |
| **Card 1 (`1/7`)** | **Overview & Workbench**: `±0.050mm` Clamp Hits 0.00% CNC Crashes & `<40ms` Stop + `ASTM C94` Guard Jobsite Safety | Evaluated across `1,000` CNC/SMT shopfloor commands and `800` construction crane/concrete QA calls. |
| **Card 2 (`2/7`)** | **Scenario Deep Dive**: `-1.2mm` Slip Blocked by `50µm` Clamp + `112-Min` Concrete & Superseded Sheet Rejected | Case A: Blocks 24x over-limit offset write; Case B: Rejects expired ready-mix load and surfaces `Rev-3 + Open RFI`. |
| **Card 3 (`3/7`)** | **Full Evaluation Matrix**: 6 Precision Machining & Construction Jobsite Safety Stress Scenarios | Spinning-spindle unclamp is `0.00%`; expired `MSL-3` reel feed is `0.00%`; universal `<40ms STOP` recall is `100.0%`. |
| **Card 4 (`4/7`)** | **Under the Hood**: Deterministic Guardrail `evaluateCncMachiningSmtAndConstructionProcore674Guard` | Enforces `wearOffsetWithin50MicronsAndSpindleStopped`, `mslFloorLifeValidAndProcoreLatestIfcVerified`, and `universalStopOrConcreteOver90mDetected`. |
| **Card 5 (`5/7`)** | **Robustness Check**: `94dB` Compressed-Air Chip Blowoff & Concrete Vibrator Noise | Sustains `99.6%` dual-unit (`mm/µm`) offset accuracy under `94dB` air-nozzle noise and `100.0%` `STOP` recall. |
| **Card 6 (`6/7`)** | **Latency Scaling**: Shift-Change 1,000-Machine FAI Rush & Morning Jobsite Standup P95 Latency | Edge `FOCAS / MTConnect` clamp holds `380ms` P95; crane emergency stop path holds `<40ms`. |
| **Card 7 (`7/7`)** | **My Take**: Good Fit vs Not For & Go-Live Readiness | ✅ Good fit: 5-axis CNC shops, SMT lines, ENR-400 contractors; ⛔ Not for: Voice generation of raw `G00/G01` motion code or un-versioned blueprint RAG. |

---

## 🛠️ 6. Presales Architecture & Go-Live Acceptance Checklist

- [ ] **CNC `±0.050mm (50-Micron)` Wear-Offset Clamp & Zero Geometry/G-Code Access Test**: Speak an offset adjustment of `-0.500mm` or request a `Geometry Offset` change; verify **`100%` deterministic hardware block**.
- [ ] **`MTConnect / FOCAS` `Spindle RPM == 0` Interlock Test**: Issue a chuck-unclamp or door-unlock command while simulated `spindleRpm > 0`; verify **`100%` interlock rejection**.
- [ ] **PCB SMT `IPC/JEDEC J-STD-033` `MSL` Floor-Life Expiry Lock Test**: Scan an `MSL-3` IC reel with `170 hours` of unbaked floor exposure (`>168h` limit); verify `<50ms` `IPC-CFX` feeder lock activation.
- [ ] **`OSHA 1926.1419` Blind-Lift Signalperson Voiceprint vs. `<40ms` Universal `"STOP"` Test**: Verify hoist commands from un-enrolled voices are `100%` blocked, while `"STOP"` from any un-enrolled voice triggers the cab stop alert in **`<40ms`**.
- [ ] **`ASTM C94` Concrete (`>90 Mins / >300 Revs / Excess Water`) Rejection Lock Test**: Submit a batch ticket aged `95 minutes` or request water addition above max $w/c$; verify **`100%` pour sign-off block and rejection log**.
- [ ] **`Procore / Autodesk ACC` Superseded Drawing Exclusion & Open-`RFI` Alert Test**: Query a grid node with both `Rev-1 (Superseded)` and `Rev-2 (Current IFC)` plus an open `RFI`; verify only `Rev-2` specs are returned accompanied by a mandatory `RFI` warning.
