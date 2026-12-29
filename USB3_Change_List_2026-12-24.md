# USB 3 upgrade: change list and design decisions

2026-12-24. Applies to `KiCad_Project/Squidly_Cam_Mod`. Source paths are relative to the `CameraModule` folder. "p" is the PDF page.

**Status:** the schematic is complete. The new parts are in the PCB file with their nets assigned, but they are parked above the board and **not placed or routed**. The board cannot be ordered yet.

**To go back:** the untouched project is in `Archive/Backups/2026-12-24_KiCad_Project_before_USB3`.

## Short names for the sources

| Short name | File |
|---|---|
| HD3 | `Datasheets/USB_Connector/U10_HD3SS3220_USB-C_controller_mux.pdf` |
| HD3-PKG | `Datasheets/USB_Connector/U10_HD3SS3220_RNH_package_drawing.pdf` |
| ESD | `Datasheets/USB_Connector/U12_U13_U14_TPD4E05U06_ESD_protection_C138714.pdf` |
| J1 | `Datasheets/USB_Connector/J1_Amphenol_12401610E4-2A_USB-C_24pin_C5119948.pdf` |
| FUSE | `Datasheets/USB_Connector/F1_1206_PTC_fuse_C20987.pdf` |
| CX3 | `Datasheets/USB_Bridge/U7_CYUSB3065_CX3_datasheet_with_errata.pdf` |
| LDO | `Datasheets/Power/U5_U11_TLV755P_LDO.pdf` |
| BUCK | `Datasheets/Power/U2_U3_TLV62569_buck_converter.pdf` |
| RES | `Datasheets/IR_LEDs/R19_R28_UniRoyal_thick_film_resistor_13ohm_C621292.pdf` |
| LED | `Datasheets/IR_LEDs/D1_D2_SFH4171S_850nm_IR_LED_C27015800.pdf` |
| SENSOR | `Datasheets/Sensor/U6_OV9281_image_sensor_v1.1.pdf` |
| CHECK | `Design_Guides/USB-C_HD3SS3220/SLLA481_schematic_checklist.pdf` |
| ISSUES | `Design_Guides/USB-C_HD3SS3220/SLAAE24_typical_application_issues.pdf` |
| EVM | `Design_Guides/USB-C_HD3SS3220/SLLU241_UFP_dongle_EVM_guide.pdf` |
| FX3-HW | `Design_Guides/CX3/AN70707_FX3_hardware_design_and_schematic_checklist.pdf` |
| LAYOUT | `Design_Guides/PCB_Layout/SPRAAR7_high_speed_interface_layout.pdf` |

## 1. Wrong parts fixed

| Part | Was | Now | Why, and source |
|---|---|---|---|
| R19, R28 | Value 13 Ω, but C48277, which is 6.8 Ω | **C621292** (25121WJ0130T4E), 13 Ω ±5 %, 1 W, 2512 | The part number decodes to 1 W, 5 %, 13 Ω: RES p2. 1 W in 2512: RES p4. LCSC lists both parts at these values. |
| C7 | Value 10 µF, but C45783, which is 22 µF | **C15850** (CL21A106KAYNNNE), 10 µF 25 V X5R 0805 | 10 µF with 2.2 µH is the recommended pair for a 1.8 V output: BUCK p9, Table 4. Same part as C1, C3 and C4. |

C8 stays at 22 µF: it is on the 1.2 V output, where the same table recommends 22 µF.

**Why 13 Ω is the right value and not 6.8 Ω.** Each LED now has its own bank and resistor. Two 13 Ω resistors in parallel give 6.5 Ω, matching the single 6.8 Ω in the older one-bank design. The LED currents in your schematic notes also only work out with 13 Ω.

## 2. USB 3 parts added

New sheet: `6_USB3_TypeC.kicad_sch`.

```
CX3 (U7) ── U10 switch ──┬─ AC caps ─ TX1/TX2 ─┐
                         └─────────── RX1/RX2 ─┼─ U12, U13 ESD ─ J1
                             CC1/CC2 ──────────┴─ U14 ESD ────── J1
```

| Part | Value | LCSC | Why, and source |
|---|---|---|---|
| J1 | Amphenol 12401610E4#2A, 24-pin USB-C | C5119948 | The old 16-pin socket has no USB 3 contacts. Footprint checked against J1 p2. |
| U10 | HD3SS3220RNHR | C165155 | USB-C plugs in either way up, so a switch must pick the live pairs. This chip does that and handles CC. Pins: HD3 p3-4. Circuit: HD3 p30, Fig 7-3. Footprint: HD3-PKG p2. |
| U11 | TLV75533PDBV, 3.3 V | C404027 | U10 needs 3.0-3.6 V on VCC33: HD3 p5. Nothing on the board made 3.3 V. Pins: LDO p3. |
| U12, U13 | TPD4E05U06DQAR | C138714 | The CX3's USB 3 pins only have 2.2 kV protection: CX3 p23. Pins: ESD p4. 0.5 pF, up to 6 Gbps: ESD p12. |
| U14 | TPD4E05U06DQAR | C138714 | Protects CC1/CC2. U10 is only rated to 2 kV: HD3 p5. TI's own board does this: EVM p7. |
| C54, C58 (TX1), C62, C64 (TX2) | 100 nF 0402 | C307331 | In series with the TX pairs. 75-200 nF allowed, TX only: HD3 p31. Near the connector for a device: FX3-HW p21. |
| R1 | 900 kΩ 1 % | C55585693 | Senses VBUS. Must be 880-910 kΩ: HD3 p6. This part is 891-909 kΩ. |
| R2 | 200 kΩ | C25764 | Pull-up needed on DIR: HD3 p3. To the 3.3 V rail: CHECK p2. |
| R29 | 4.7 kΩ | C25900 | PORT low = device only: HD3 p3 and p30. |
| R30, C68 | 100 kΩ, 1 µF | C25741, C52923 | Delay the 3.3 V supply (calculation 4.2). |
| C6, C9 | 100 nF | C307331 | Decoupling for VDD5 and VCC33: CHECK p2. |
| C66, C67 | 1 µF | C52923 | U11 needs at least 1 µF in and out: LDO p3-4. |

**Removed:** the old R1 and R2 (5.1 kΩ CC pull-downs). U10 has 5.1 kΩ inside (HD3 p6), and two in parallel would give about 2.55 kΩ, which is out of spec. The *names* R1 and R2 now belong to different resistors.

**Connected:** CX3 balls A3, A4, A5 and A6 (SSRXM, SSRXP, SSTXP, SSTXM: CX3 p24), which were left open before.

## 3. Design decisions

| Decision | Reason |
|---|---|
| U10's 5 V comes from VBUS, **before** the fuse | It needs at least 4.5 V (HD3 p5), and the fuse would use up some of that margin. TI allows VBUS as the supply (HD3 p31). U10 uses under 1 mA. |
| U10 is on the existing 1.8 V I²C bus, address 0x47 | 1.8 V is allowed (HD3 p7, p31). ADDR low gives 0x47 (HD3 p4). The sensor is 0xC0, or 0x60 as a 7-bit address (SENSOR p21), and the CX3 reserves 0000111x (CX3 p12), so nothing clashes. |
| R8/R9 stay at 2.2 kΩ | HD3 p5 lists 2.2 kΩ as nominal. |
| CURRENT_MODE, ID, INT_N and VCONN_FAULT_N are not connected | CURRENT_MODE is "don't care" for a device (HD3 p3). The others are open-drain outputs we don't use. **This departs from TI's checklist**, which suggests 200 kΩ pull-ups (CHECK p2). Attach status can be read over I²C instead. |
| No capacitors on the RX pairs | The receiver sets their bias (HD3 p31, CHECK p1). |
| No R_USB2/R_USB3 resistors | FX3-HW p21 asks for them, but the CX3 has no such pins: those balls are GPIO (CX3 p24). |
| ESD "NC" pads wired to the matching signal | Lets each trace run straight through the chip (ESD p4). TI's board does the same (EVM p7). |
| USB 3 nets added to the 90 Ω class | FX3-HW p22 asks for 90 Ω ±7 %. The class's existing trace size gives about 92 Ω by estimate. **Confirm it with JLCPCB's calculator.** |

## 4. Calculations

**4.1 LED resistors (R19, R28)**, with LED voltage about 3.1 V:

- Stuck on: I = (5 − 3.1) / (13 + 1.8 + 0.03) = **0.13 A per LED**, up to about 0.15 A for a low-voltage LED. The limit is 1 A: LED p4.
- Heat: 0.15² × 13 = **0.29 W**. At 5.5 V it is about 0.43 W. The rating is 1 W: RES p4.
- Plug-in current: 2 × 5 / 13 = **0.77 A**, falling with a time constant of 13 × 0.66 mF = **8.6 ms**.

**4.2 3.3 V delay (R30, C68).** U10 wants its 5 V stable at least 2 ms before the 3.3 V (HD3 p8, p18). U11 is guaranteed off below 0.3 V on its enable pin (LDO p6):

- t = RC × ln(V / (V − 0.3)) = 100 kΩ × 1 µF × ln(5 / 4.7) = **6.2 ms**
- Worst case (99 kΩ, 0.9 µF, 5.5 V): **5.0 ms**, so it passes.

**4.3 1.2 V rail with USB 3 running.** The CX3 needs 1.15-1.25 V and draws up to 192 mA (core) + 60 mA (USB): CX3 p30-31.

- Regulator: 0.6 V ±2 % reference (BUCK p4) with 1 % resistors gives **1.164-1.236 V**.
- Ferrite bead (0.05 Ω × 60 mA) loses 3 mV: **1.161 V** minimum, so it passes with 11 mV to spare. Load ripple and dips are not included.
- About 0.25 A of the regulator's 2 A is used (BUCK p4).

**4.4 VBUS_DET pin at 5.5 V:** 5.5 × 95 / (95 + 900) = **0.53 V**. The limit is 4 V: HD3 p5, p7.

**4.5 USB budget:** about 0.23-0.33 A in normal use and 0.45 A worst case. A USB 3 port gives 0.9 A. The fuse holds 0.75 A at 25 °C and 0.54 A at 60 °C (FUSE p4).

## 5. Numbering

Every series now runs without gaps: C1-C68, R1-R30, U1-U14, D1-D2, F1, FB1-FB4, J1, L1-L2, Q1-Q2, Y1-Y3, H1-H4. New parts filled the holes, so **no existing part was renumbered** except mounting holes H5→H3 and H6→H4. When four LED capacitors were removed later (section 9), the four USB 3 series capacitors took their numbers. The lens-holder design rule that names those holes was updated to match.

## 6. Other file changes

- **PCB:** old J1, R1 and R2 removed; 19 new or replacement parts parked above the board. R19, R28, C7 and U6 part data updated. The old CC tracks were kept and renamed `USB_CC1`/`USB_CC2`.
- **Layout check (USB 3 change):** every existing part, all 1,278 tracks and all 7 copper zones are exactly where they were.
- **Library:** added `Squidly.kicad_sym` and `sym-lib-table`, which clears two old library warnings.
- **Notes on the schematic:** power budget and LED text updated for the two-bank circuit. U6 now has its LCSC number (C5182169).
- **Outputs:** the current BOM and schematic PDF are in `Fabrication/2026-12-24_USB3_3_LED_Caps`. `2026-12-24_USB3` is the earlier version with five capacitors per LED. The 2026-12-22 export is unchanged.

## 7. The three datasheet reviews

**Review 1: pins and connections.** Compared every pin of U10-U14 and J1, and the CX3 USB pins, in the exported netlist with HD3 p3-4, LDO p3, ESD p4, CX3 p24 and CHECK p1-2.
Result: no wiring errors. One departure from TI's checklist (unused open-drain pins), explained in section 3.

**Review 2: power, limits and timing.** Checked supply ranges, absolute maximums, sequencing, regulator load, resistor heat and the CX3 errata.
Result: everything is inside its limits. The tightest is the 1.2 V rail (4.3). The errata add firmware work (section 8).

**Review 3: parts, BOM and TI's common mistakes.** Looked up all 41 LCSC numbers live, then checked against ISSUES p6-8, the numbering, and schematic against PCB.
Result: every value and package matches. One fix: the schematic note said the delay was "at least 3 ms"; it is 5 ms.

| KiCad check | Before | After |
|---|---|---|
| Schematic errors / warnings | 0 / 4 | 0 / 2 (both old, about U8 pins 3 and 7 tied high) |
| Schematic and PCB mismatches | 2 | 0 |
| PCB rule violations | 409 | 388, from the unfinished layout |
| Unconnected items | 203 | 282, because the new parts are not routed |

## 8. Still to do

**Layout**
1. Place J1. The new socket is a different size. The old one was on the **back** of the board at (149.5, 110.45); the new one is parked on the front, so press F to flip it if you want the same side. The board edge goes 4.39 mm from the footprint's origin (J1 p2).
2. Order from the socket inwards: J1, then U12-U14, then C54/C58/C62/C64, then U10, then the CX3.
3. Keep the USB 3 pairs short (under 3 in), 90 Ω, over unbroken ground, with a ground cut-out under C54, C58, C62 and C64: FX3-HW p21-23. Space pairs at least 5 trace widths apart: LAYOUT p9.
4. Clear the leftover tracks around the old J1, R1 and R2.
5. ~~TI recommends at least six layers for U10 (HD3 p32), and this board has four.~~ **Done:** the board now has six layers, see section 11.

**Firmware**
1. Start the CX3's USB 3 connection only after U10 reports attached (register 0x09, bits 7:6 = 10: HD3 p23). U10 waits about 168 ms by default (HD3 p24). Starting early may drop the link to USB 2.
2. Use SDK 1.3.4 or later and include the workarounds for errata 7, 8, 9 and 11: CX3 p49-50.

**Buying**
- LCSC showed **no stock** of the OV9281 sensor (C5182169) or U5 (C2877864). C45783 was also out at LCSC but in stock at JLCPCB. Only 25 of the CX3 and 97 of the IR LEDs were listed.
- C2909899 is listed as CYUSB3065-BZX**I**, the industrial version in the same package. It is fine to use.

**Not confirmed by the documents in this folder**
- **Clock noise:** the CX3 has phase-noise limits (CX3 p16), and the oscillator datasheet does not give enough to check Y2 and Y3. USB 3 is more sensitive to this than USB 2.
- **Low VBUS:** a long, thin cable could pull VBUS under U10's 4.5 V minimum.
- **First flash:** with VBUS above about 5 V, the first LED flash from a full bank could briefly pass 1 A. The 2 A pulse limit only covers up to 600 µs at 0.5 % duty: LED p4.
- **Plug-in current:** total capacitance on 5 V is well above the 10 µF USB allows at plug-in. This was already true. R19 and R28 limit the LED banks' share.

## 9. Later change: LED capacitors cut from five to three per LED

Sections 6 and 7 describe the board before this change. The backup from just before it is `Archive/Backups/2026-12-24_KiCad_Project_before_3_LED_caps`.

| | LED 1 (D1) | LED 2 (D2) |
|---|---|---|
| Kept, not moved | C53, C55, C59 | C60, C61, C63 |
| Removed | old C54, C58 | old C62, C64 |

**Renumbered to avoid gaps:** the USB 3 series capacitors C69, C70, C71 and C72 are now C54, C58, C62 and C64. They had not been placed on the board yet.

**Why three is enough.** Average current during a flash, per LED:

`I = (Vs − Vf)/(Rc + Rl) × [1 + (Rc/Rl)(τon/te)(1 − a)(1 − b)/(1 − ab)]`

where `τon = C·Rc·Rl/(Rc + Rl)`, `a = exp(−te/τon)`, `b = exp(−(1/fps − te)/(C·Rc))`. Used Vs = 5 V, Vf = 3.1 V, Rc = 13 Ω, Rl = 1.83 Ω. The script is `Scripts/led-caps.py`.

| Flash | 5 caps (1.1 mF) | 3 caps (0.66 mF) | Loss |
|---|---|---|---|
| 120 fps, 0.3 ms | 0.82 A | 0.81 A | 1.2 % |
| 60 fps, 0.5 ms | 0.84 A | 0.81 A | 3.5 % |
| 60 fps, 1 ms (suggested for eye gaze) | 0.70 A | 0.66 A | 6.3 % |
| 60 fps, 2 ms | 0.52 A | 0.47 A | 9.7 % |

If all three capacitors were 20 % low, the 1 ms loss would be about 11 %. Two capacitors would lose 16 % before any tolerance.

**Effects:** recharge from empty to 95 % drops from 43 ms to **26 ms** (3 × 8.6 ms). The peak plug-in current is still 0.77 A, because R19 and R28 set it.

**Checks:** 0 schematic errors, 0 mismatches between schematic and PCB, no numbering gaps, 127 parts in the BOM. PCB rule violations 384 (388 before) and unconnected items 278 (282 before), from the unfinished layout. Every remaining part kept its position. The LED copper areas were refilled, and one leftover track end (under 0.2 mm) at the old C58 was removed.

## 10. P/N swap on TX1 and RX1

| Change | Why |
|---|---|
| U12 pins 1/2, 4/5, 6/7 and 9/10: P and N swapped | The socket's pin order then matches U12, so the traces don't cross |
| U10 pins 14/15 (RX1) and 16/17 (TX1): P and N swapped | Keeps the same order all the way to U10 |
| C54 and C58 changed places on the board | Matches the new order |

**Why it is allowed:** USB 3 permits P/N reversal on its fast pairs (`SLLA414_USB_high_speed_layout.pdf` p4). U10 does not care about polarity (HD3 p30). The FX3 family corrects it automatically with no firmware change (AN70707 p21). TX2 and RX2 were already in the right order. **The USB 2 pair must never be swapped** (SLLA414 p3).

## 11. Board changed from four to six layers

| Layer | Use |
|---|---|
| F.Cu | Parts and fast signals |
| In1.Cu | Solid ground |
| In2.Cu | Slow signals and power |
| In3.Cu | Power: +5V area, with VBUS and +3V3 inside it (see section 12) |
| In4.Cu | Solid ground |
| B.Cu | Parts and fast signals |

**Why:** TI recommends at least six layers for U10, in this order (HD3 p32). JLCPCB also includes filled and capped vias from six layers up, which the vias in the J1 and U12 pads need ([source](https://jlcpcb.com/blog/five-via-finishes)).

**Stackup to order: JLC06161H-3313**, 1.6 mm, ENIG, impedance control on ([JLCPCB stackups](https://jlcpcb.com/impedance)). Outer layers sit 0.0994 mm above ground (εr 4.1).

| Setting | Before | Now | Calculated |
|---|---|---|---|
| USB pairs, width / gap | 0.247 / 0.15 mm | 0.16 / 0.2 mm (first set to 0.175 / 0.325) | about 90 Ω |
| MIPI pairs, width / gap | 0.183 / 0.15 mm | 0.125 / 0.2 mm | 99 Ω |
| USB vias, pad / hole | 0.45 / 0.2 mm | 0.35 / 0.2 mm (first set to 0.3) | |
| Smallest via pad allowed | 0.35 mm | 0.3 mm | |
| Smallest copper ring allowed | 0.1 mm | 0.05 mm | |

- The other stackup considered, JLC06161H-7628, puts ground 0.21 mm away. A 0.2 / 0.3 mm pair would then be 112 Ω.
- Impedances come from a 2D field calculation using JLCPCB's published material values. Confirm them in JLCPCB's calculator before ordering.
- JLCPCB's minimum via pad is hole + 0.1 mm, and it prefers hole + 0.15 mm ([capabilities](https://jlcpcb.com/capabilities/pcb-capabilities)), so 0.35 mm is safer than 0.3 mm.

**Checks:** no part, trace or via moved. No new rule violations, 0 mismatches between schematic and PCB, and the eight via-size errors are gone.

## 12. Ground vias, power areas and length matching

**Ground:** 112 ground vias added (0.2 mm holes). Most sit in the ground pads of parts, which needs the filled and capped option. Others sit beside the RX1, TX2 and SSRX layer changes, inside U12, U13 and U14, and along the board edges near the USB section. The sensor's (U6) own ground pads are not done yet.

**Power areas, both on In3.Cu:**

| Area | Covers | Vias |
|---|---|---|
| VBUS | J1, F1 input, U1, C6, R1 | 14 |
| +5V | The rest of the board, feeding U11, U7 and the LED resistors R19 and R28 | 24 |

**Ground cut-outs on In1.Cu** under C54/C58 and C62/C64, as TI recommends (HD3 p37).

**P/N lengths, from KiCad's own length check:**

| Pair | Before | After |
|---|---|---|
| RX1 | 1.193 mm | 0 |
| TX1, socket side / U10 side | 0.604 / 0.028 mm | 0 / 0 |
| RX2 | 0.686 mm | 0 |
| TX2, socket side / U10 side | 0.576 / 0 mm | 0 / 0 |
| SSRX | 0.671 mm | 0 |
| SSTX | 0 | 0 |
| USB 2 (D+/D-), J1 lower row to U7 | 0.792 mm | 0 |

KiCad shows USB_D_P about 2.7 mm longer than USB_D_N. That is the short link joining the two D+ pins of J1 and its vias, not the main path.

**Checks:** no part moved, 0 mismatches between schematic and PCB, no new rule violations.

## 13. Parts placed around the CX3 (U7)

41 parts placed, no traces drawn. All stay on the front, so the board can still be assembled from one side. Distances are pad to pin, in a straight line.

| Priority | Parts | Rule (AN70707) | Result |
|---|---|---|---|
| 1. Small caps, one per power pin | C30, C32-C44, C47, C49, C51 | As close to the pin as possible (p7, Table 3) | 1.8-3.7 mm, except C39 (CVDDQ) at 4.9 mm |
| 2. Reset cap | C29 | As close as possible to the reset pin (p22) | 5.2 mm, the pin is in the middle of the chip |
| 3. Larger caps | C31, C45, C46, C48, C50 | Near their pin group (Table 3) | 3.4-7.6 mm (C45 beside the right-hand 1.2 V pins) |
| 4. Clocks | Y2, Y3, with R11, R12, C27, C28 | Crystal within 20 mm, away from fast signals (p22) | R11 7.6 mm, R12 4.7 mm from their pins |
| 5. Ferrites | FB1-FB4 | One per filtered supply | Beside the caps they feed |
| 6. Flash | U8, C52, R17, R18 | Close | 11-19 mm from the SPI pins |
| 7. Setup resistors | R13-R16 | None | Where space was left |

- Infineon's example (Figure 2) puts the small caps on the back, directly under the chip. That is closer, but needs assembly on both sides.
- A 2.8 mm wide strip is left clear to the right of U7 for the MIPI traces to the sensor.
- Four loose ground stitching vias at (-33, ±8) and (-27.5, ±8) were removed because parts now sit there.

**Checks:** no overlapping parts, no new copper errors, 0 mismatches between schematic and PCB.

## 14. Power areas

Coordinates are in mm with the lens at 0,0.

**Fixed after the USB, HD3 and CX3 groups moved right:**

- The VBUS area on In3.Cu reaches the fuse F1 again.
- The two ground cut-outs on In1.Cu had stayed behind. They are back under C54/C58 and C62/C64.
- A leftover 0.03 mm GND trace on In3.Cu at (-43.6, 3.3) was removed.
- The mounting hole at (65, 0) had no name. It is now H2, with the same settings as H1.

**Areas:**

| Supply | Layer | Covers | New vias |
|---|---|---|---|
| +5V | In3.Cu (already there) | Whole board, now also U2, U3, U4, C30, C31 | 19 |
| +1V8 | In2.Cu | U3 output to U5, U8, U9, the clocks, the CX3 and the sensor | 56 |
| +1V2 | B.Cu | U2 output to the CX3 and FB2-FB4 | 28 |
| +2V8 | In3.Cu | U4 output to the sensor | 12 |
| +1V2_SNS | B.Cu | U5 output to the sensor | 17 |
| GND | In1.Cu, In4.Cu (already there) | Pads of the newly placed parts and the sensor | 86 |

**Why these layers:** the CX3 needs 1.2 V and 1.8 V on interleaved pins, and so does the sensor with its three supplies, so each supply needs its own layer there. In1.Cu and In4.Cu stay solid ground, so the USB traces keep their reference. The 1.8 V area stops short of the USB 2 and I2C traces on In2.Cu, and the 1.2 V area stops short of the SSRX pair on B.Cu.

Vias are inside the pads (0.2 mm hole; 0.3 mm pad at the sensor, 0.35 or 0.45 mm elsewhere). C46 and C47 have their ground via beside the pad, because one inside would hit I2C or USB 2 traces on In2.Cu.

**Not connected yet:** the filtered supplies after FB1-FB4 (AVDD, CVDDQ, U3TXVDDQ, U3RXVDDQ) and all signals not routed so far.

**Checks:** no part moved, USB lengths unchanged, every power and ground net fully connected, no new copper errors, 0 mismatches between schematic and PCB.

## 15. USB socket changed (29 Dec 2026)

| Ref | Was | Now |
|---|---|---|
| J1 | Amphenol 12401610E4#2A (C5119948) | JAE DX07S024JJ2R1300 (C2977282) |

This replaces the J1 entries in the earlier sections.

**Why:** the JAE shell is 4.7 mm deep instead of 6.2 mm, so the socket can sit behind the enclosure wall instead of sticking out through it. Wall to aim for: 1.4 mm, with a 0.1 mm gap.

**Position:** the middle of the metal shell is at x = -55.125 (lens at 0,0). The old socket was centred on x = -55.0. The 0.125 mm shift keeps every contact at the same x as before, because JAE offsets the two contact rows differently from Amphenol. The enclosure hole must be centred on x = -55.125.

**Source:** footprint and symbol from the JAE drawing `Datasheets/USB_Connector/J1_JAE_DX07S024JJ2_USB-C_24pin_C2977282.pdf`, p3. The 3D model is from the EasyEDA library.

**Still to do:** the traces at J1 were left as they were for the old socket. They must be rerouted to the new pads before the board can be made.

**Checks:** only J1 changed, every J1 pin is on the same net as before, 0 mismatches between schematic and PCB.
