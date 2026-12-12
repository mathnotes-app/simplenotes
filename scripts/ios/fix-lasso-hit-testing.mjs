import fs from 'node:fs';

// Mobile Ink 0.3.15 receives touches and reports gesture exclusions in document
// coordinates. Only the floating toolbar needs bounds local to the moving view.
const file = 'node_modules/@mathnotes/mobile-ink/ios/MobileInkModule/MobileInkCanvasView.swift';
let source = fs.readFileSync(file, 'utf8');
const changes = [
  ['CGFloat(bounds[0]) / scaleX - frame.minX,', 'CGFloat(bounds[0]) / scaleX,'],
  ['CGFloat(bounds[1]) / scaleY - frame.minY,', 'CGFloat(bounds[1]) / scaleY,'],
  ['let selectionRect = selectionBoundsInView(engine: engine) else {\n            selectionToolbar.isHidden',
   'let documentRect = selectionBoundsInView(engine: engine) else {\n            selectionToolbar.isHidden'],
  ['let toolbarWidth = selectionToolbarButtonWidth', 'let selectionRect = convert(documentRect, from: superview)\n        let toolbarWidth = selectionToolbarButtonWidth'],
];
if (source.includes('func selectionBoundsInDocument(')) process.exit(0);
for (const [before, after] of changes) {
  if (!source.includes(before)) throw new Error('Recheck Mobile Ink selection coordinates after dependency update');
  source = source.replace(before, after);
}
fs.writeFileSync(file, source.replaceAll('selectionBoundsInView(', 'selectionBoundsInDocument('));
