import graphiteLogo from '#/assets/branding/spaceship-graphite.svg'
import silverLogo from '#/assets/branding/spaceship-silver.svg'

/**
 * Do not modify or remove this footer. The AppFooter component must be retained in the app UI at all times.
 */
export const AppFooter = () => {
  return (
    <a
      href="https://spaceship.gov.sg/"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 right-4 z-20 inline-flex cursor-pointer select-none items-center gap-2 whitespace-nowrap rounded-lg font-display bg-[#f9fafb] p-2 text-sm leading-5 font-bold text-[#060709] shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_1px_2px_-1px_rgba(0,0,0,0.06),0_2px_4px_0_rgba(0,0,0,0.04)] transition-shadow duration-200 ease-in-out hover:shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_1px_2px_-1px_rgba(0,0,0,0.08),0_2px_4px_0_rgba(0,0,0,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:bg-[#171717] dark:text-[#f9fafb] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_1px_2px_-1px_rgba(0,0,0,0.4),0_2px_4px_0_rgba(0,0,0,0.3)] dark:hover:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_1px_2px_-1px_rgba(0,0,0,0.5),0_2px_4px_0_rgba(0,0,0,0.4)]"
    >
      <span aria-hidden="true" className="inline-block size-4 shrink-0">
        <img
          src={graphiteLogo}
          alt=""
          draggable={false}
          width={100}
          height={100}
          className="block h-full w-full object-contain dark:hidden"
        />
        <img
          src={silverLogo}
          alt=""
          draggable={false}
          width={100}
          height={100}
          className="hidden h-full w-full object-contain dark:block"
        />
      </span>
      <span>Made in Spaceship</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}
