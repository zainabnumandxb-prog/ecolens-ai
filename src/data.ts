// EDIT ME. All numbers are illustrative demo estimates (kg CO2e), NOT verified.
// footprint = making and transporting one item. recovery = possible saving from correct disposal.
export type Bin = 'Recyclable' | 'Compost' | 'E-Waste' | 'Landfill'
export type Item = { name: string; coco?: string; footprint: number; recovery: number; bin: Bin; swap: string; why: string; how: string }
const i = (name: string, coco: string | undefined, footprint: number, recovery: number, bin: Bin, swap: string, why: string, how: string): Item =>
  ({ name, coco, footprint, recovery, bin, swap, why, how })
const ewaste = 'Wipe your data, then take it to an e-waste collection point.'
const food = 'Remove stickers and packaging, then compost.'
export const items: Item[] = [
  i('Single-use plastic bottle', 'bottle', 0.08, 0.03, 'Recyclable', 'Reusable bottle', 'Its production impact is shared over many refills.', 'Empty it and recycle where plastic is accepted.'),
  i('Reusable bottle', 'bottle', 1.5, 0, 'Landfill', 'Keep using this one', 'Reuse beats replacing it.', 'Reuse first. At end of life, check local metal or plastic recycling.'),
  i('Paper cup (lined)', 'cup', 0.05, 0, 'Landfill', 'Reusable mug', 'Lined cups are hard to recycle.', 'Use general waste unless a cup collection exists.'),
  i('Banana', 'banana', 0.1, 0.03, 'Compost', 'Buy only what you will eat', 'Less food is wasted.', food),
  i('Apple', 'apple', 0.07, 0.02, 'Compost', 'Local seasonal fruit', 'It may need less transport and storage.', food),
  i('Orange', 'orange', 0.08, 0.02, 'Compost', 'Local seasonal fruit', 'It may need less transport and storage.', food),
  i('Mobile phone', 'cell phone', 70, 1, 'E-Waste', 'Repair or buy refurbished', 'It avoids making a new device.', ewaste),
  i('Laptop', 'laptop', 250, 4, 'E-Waste', 'Upgrade, repair or refurbished', 'A longer life spreads the impact.', ewaste),
  i('Keyboard', 'keyboard', 20, 0.4, 'E-Waste', 'Repair or second-hand', 'It avoids new manufacturing.', ewaste),
  i('Computer mouse', 'mouse', 5, 0.1, 'E-Waste', 'Repair or second-hand', 'It avoids new manufacturing.', ewaste),
  i('Book', 'book', 1, 0.3, 'Recyclable', 'Borrow, share or donate', 'One copy serves many readers.', 'Donate if usable; otherwise recycle clean paper.'),
  i('Greasy food packaging', undefined, 0.1, 0, 'Landfill', 'Reusable container', 'It avoids contaminated waste.', 'Put in general waste.'),
]
