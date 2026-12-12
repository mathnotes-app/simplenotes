import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

// Exercise the installed Swift hit tests with deterministic engine bounds.
// The canvas frame moves as the viewport follows the user down a document.
const source = readFileSync('node_modules/@mathnotes/mobile-ink/ios/MobileInkModule/MobileInkCanvasView.swift', 'utf8');
function methodRange(start, end) {
  const first = source.indexOf('private func ' + start + '(');
  const last = source.indexOf('private func ' + end + '(', first);
  if (first < 0 || last < 0) throw new Error('Cannot locate selection methods');
  return source.slice(first, last);
}
const code = `
import Foundation
import CoreGraphics
class SelectionTest {
    let scaleX: CGFloat = 2
    let scaleY: CGFloat = 2
    var frame = CGRect.zero
    var engineBounds: [Float] = []
    func getSelectionCount(_ engine: OpaquePointer) -> Int { 1 }
    func getSelectionBounds(_ engine: OpaquePointer, _ bounds: inout [Float]) { bounds = engineBounds }
    ${methodRange('selectionBoundsInDocument', 'updateSelectionToolbarFrame')}
    ${methodRange('selectionBoundsContain', 'handleFingerSelectionTouch')}
    func run() {
        let engine = OpaquePointer(bitPattern: 1)!
        for page in [0, 1, 2, 19] {
            let y = page * 1061
            frame = CGRect(x: page == 0 ? 0 : 120, y: y, width: 700, height: 900)
            engineBounds = [400, Float(2 * y + 200), 800, Float(2 * y + 600)]
            let center = CGPoint(x: 300, y: y + 200)
            precondition(selectionBoundsInDocument(engine: engine)!.contains(center))
            precondition(selectionBoundsContain(center, engine: engine, padding: 24))
            precondition(selectionHandleHitTest(CGPoint(x: 400, y: y + 300), engine: engine) == 7)
            if page > 0 {
                precondition(!selectionBoundsContain(CGPoint(x: 300, y: 200), engine: engine, padding: 24))
            }
        }
    }
}
SelectionTest().run()
`;
execFileSync('xcrun', ['swift', '-'], { input: code, stdio: ['pipe', 'inherit', 'inherit'] });
