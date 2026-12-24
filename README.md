# Squidly Camera Module

OV9281 image sensor → MIPI CSI-2 → CYUSB3065 (CX3) → USB-C, with IR LED illumination.

## Where things are

| Folder | Contents |
|---|---|
| `KiCad_Project` | The live design. Open `Squidly_Cam_Mod.kicad_pro`. |
| `Fabrication` | Dated manufacturing exports (Gerbers, BOM, CPL, schematic PDF) and JLCPCB quotes |
| `Datasheets` | Component datasheets, grouped by circuit block |
| `Design_Guides` | Application notes, checklists, EVM guides and layout guides |
| `Reference_Designs` | Other people's boards, kept as downloaded |
| `Images` | Dated board renders and layout screenshots |
| `USB3_Change_List_2026-12-24.md` | What changed for USB 3, why, and which datasheet page it came from |
| `Archive` | Old parts, duplicates, `Backups` of the KiCad project, and `rename_log_2026-12-24.csv` (old path → new path) |

## Find a datasheet by reference designator

| Ref | Part | Folder in `Datasheets` |
|---|---|---|
| U1 | USBLC6-2, USB 2.0 ESD protection | `USB_Connector` |
| U2, U3 | TLV62569, buck converter | `Power` |
| U4 | LP3984, LDO | `Power` |
| U5, U11 | TLV755P, LDO | `Power` |
| U6 | OV9281, image sensor | `Sensor` |
| Lens holder (H3, H4) | Arducam M12 holders, drawings for 9 models. The library part `LensHolder_M12_20mm` is **MH20161507** (PDF page 4: 16 x 16 mm, 7 mm tall, holes 20 mm apart) | `Sensor` |
| U7 | CYUSB3065 (CX3), MIPI to USB bridge | `USB_Bridge` |
| U8 | W25Q32JW, SPI flash | `USB_Bridge` |
| U9 | SN74LVC1G08, AND gate | `IR_LEDs` |
| U10 | HD3SS3220, USB-C controller and mux | `USB_Connector` |
| U12, U13, U14 | TPD4E05U06, ESD protection | `USB_Connector` |
| J1 | Amphenol 12401610E4#2A, 24-pin USB-C | `USB_Connector` |
| F1 | 1206 PTC fuse | `USB_Connector` |
| D1, D2 | SFH 4171S, 850 nm IR LED | `IR_LEDs` |
| Q1, Q2 | AO3416, MOSFET | `IR_LEDs` |
| R19, R28 | 13 Ω resistor (Uni-Royal series datasheet) | `IR_LEDs` |
| R24, R27 | 1.8 Ω resistor | `IR_LEDs` |
| C53, C55, C59, C60, C61, C63 | 220 µF LED bank capacitors | `IR_LEDs` |
| Y1, Y2, Y3 | YXC YSO110TR, oscillators | `Clocks` |
| L1, L2 | 2.2 µH inductor | `Power` |
| FB1-FB4 | Ferrite bead | `Power` |
| 10 µF / 22 µF capacitors | Samsung MLCC catalogue | `Power` |

## Conventions

- **Datasheets:** `RefDes_PartNumber_Description_LCSCnumber.pdf`
- **Fabrication exports:** a new `YYYY-MM-DD_Name` folder for each export; never overwrite an old one
- **Images:** `YYYY-MM-DD_description.png`
- **KiCad:** don't rename or move files inside `KiCad_Project` in Finder. The schematic sheets, `Squidly.kicad_sym`, `Squidly.pretty` and `3dmodels` are linked by name.
