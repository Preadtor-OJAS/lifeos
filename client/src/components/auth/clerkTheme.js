/**
 * Shared Clerk appearance matching LifeOS Smoky Black & Electric Cyan theme.
 */
export const clerkAppearance = {
  variables: {
    colorPrimary: '#66FCF1',
    colorPrimaryForeground: '#0B0C10',
    colorBackground: '#12161d',
    colorInputBackground: '#0B0C10',
    colorInputText: '#FFFFFF',
    colorText: '#FFFFFF',
    colorTextSecondary: '#C5C6C7',
    colorNeutral: '#C5C6C7',
    colorDanger: '#f87171',
    borderRadius: '0.75rem',
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, sans-serif',
  },
  elements: {
    rootBox: 'w-full',
    cardBox: 'shadow-2xl shadow-black/60 border border-[rgba(197,198,199,0.14)] rounded-2xl',
    card: 'bg-[#12161d]/95 backdrop-blur-xl rounded-2xl',
    headerTitle: 'text-white font-bold tracking-tight',
    headerSubtitle: 'text-[#C5C6C7]/80',
    socialButtonsBlockButton:
      'bg-[#1F2833]/70 border border-[rgba(197,198,199,0.16)] text-white hover:bg-[#1F2833] hover:border-[#45A29E]/60 transition-colors',
    socialButtonsBlockButtonText: 'text-white font-medium',
    dividerLine: 'bg-[rgba(197,198,199,0.14)]',
    dividerText: 'text-[#C5C6C7]/60 text-xs uppercase',
    formFieldLabel: 'text-[#C5C6C7] text-sm font-medium',
    formFieldInput:
      'bg-[#0B0C10]/80 border border-[rgba(197,198,199,0.18)] text-white placeholder-[#C5C6C7]/45 focus:border-[#66FCF1] focus:ring-2 focus:ring-[#66FCF1]/20',
    formButtonPrimary:
      'bg-[#66FCF1] text-[#0B0C10] font-semibold hover:bg-[#7cfdf4] hover:shadow-[0_0_20px_rgba(102,252,241,0.28)] transition-all',
    footerActionLink: 'text-[#66FCF1] hover:text-[#45A29E] font-medium',
    footerActionText: 'text-[#C5C6C7]/75',
    footer: 'bg-[#0E1117]/90 border-t border-[rgba(197,198,199,0.1)]',
    identityPreviewText: 'text-white',
    identityPreviewEditButton: 'text-[#66FCF1] hover:text-[#45A29E]',
    formFieldWarningText: 'text-amber-300',
    formFieldErrorText: 'text-red-400',
    alert: 'overflow-hidden break-words',
    alertText: 'text-red-300 break-words min-w-0 whitespace-normal',
    userButtonPopoverCard:
      'bg-[#12161d] border border-[rgba(197,198,199,0.14)] shadow-2xl shadow-black/60',
    userButtonPopoverActionButton: 'text-[#C5C6C7] hover:bg-[#1F2833] hover:text-white',
    userButtonPopoverActionButtonText: 'text-[#C5C6C7]',
    userButtonPopoverFooter: 'border-t border-[rgba(197,198,199,0.1)]',
    userPreviewMainIdentifier: 'text-white font-semibold',
    userPreviewSecondaryIdentifier: 'text-[#C5C6C7]/75',
    avatarBox: 'ring-2 ring-[#45A29E]/60 hover:ring-[#66FCF1] transition-all',
  },
};
