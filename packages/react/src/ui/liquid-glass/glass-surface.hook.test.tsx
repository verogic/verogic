import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { AlertDialog, AlertDialogContent, AlertDialogTitle } from '../overlay'
import { useGlassSurface } from './glass-surface.hook'

/**
 * A panel that uses the hook.
 *
 * @param props - The caller's ref.
 * @returns The panel.
 */
function Panel ({ panelRef }: { panelRef: React.Ref<HTMLDivElement> }) {
  const glass = useGlassSurface(panelRef, { color: 'red' })

  return <div ref={glass.ref} style={glass.style} data-testid='panel'>{glass.filter}</div>
}

describe('useGlassSurface', () => {
  it('sets the caller ref and keeps the caller style, with no filter where the browser cannot refract', () => {
    const ref = createRef<HTMLDivElement>()
    render(<Panel panelRef={ref} />)

    expect(ref.current).toBe(screen.getByTestId('panel'))
    expect(screen.getByTestId('panel')).toHaveStyle({ color: 'rgb(255, 0, 0)' })
    expect(screen.getByTestId('panel').querySelector('filter')).toBeNull()
  })

  it('gives overlay panels the glass surface', () => {
    render(<AlertDialog open><AlertDialogContent aria-describedby={undefined}><AlertDialogTitle>Delete?</AlertDialogTitle></AlertDialogContent></AlertDialog>)

    expect(screen.getByRole('alertdialog')).toHaveClass('glass-surface')
    expect(screen.getByRole('alertdialog')).not.toHaveClass('bg-popover')
  })
})
