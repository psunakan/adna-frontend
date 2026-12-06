import { useContactDrawer } from './ContactDrawer'
import { MemberProfileButton } from './MemberProfileButton'
import { SocialLinks } from './SocialLinks'

export function Footer() {
  const { open: openContactDrawer } = useContactDrawer()

  return (
    <footer className="fixed bottom-0 left-0 right-0 bg-pcna-green text-white py-3 z-50 shadow-[0_-2px_10px_rgba(0,0,0,0.2)] border-t-4 border-pcna-red">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center space-x-6">
            <MemberProfileButton variant="light" size="sm" />
            <button
              type="button"
              onClick={openContactDrawer}
              className="text-sm font-extrabold uppercase tracking-widest hover:text-pcna-red transition-colors bg-transparent border-0 cursor-pointer text-white p-0"
            >
              Contact Us
            </button>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <span className="text-[10px] opacity-75 uppercase">Follow us:</span>
            <SocialLinks iconClassName="hover:text-pcna-red" />
          </div>
        </div>
        <div className="pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.15)' }}>
          <p className="mt-2 text-center text-[11px] font-normal normal-case tracking-normal opacity-75">
            &copy; 2026 A-DNA. Designed by Forge Sync. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
