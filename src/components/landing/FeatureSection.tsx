import { type FC, type PropsWithChildren } from 'react'

import { cn } from '#/lib/utils'
import { LandingSection } from './LandingSection'
import { SectionHeadingText } from './SectionHeadingText'

interface FeatureSectionProps extends PropsWithChildren {
  title: string
  imgSrc?: string
  description?: string
  className?: string
  reverse?: boolean
}

export const FeatureSection: FC<FeatureSectionProps> = ({
  children,
  imgSrc,
  title,
  className,
  reverse = false,
  description,
}) => {
  return (
    <LandingSection className={className}>
      <div
        className={cn(
          'flex flex-col items-center gap-10 lg:flex-row lg:gap-[8.25rem]',
          reverse && 'lg:flex-row-reverse',
        )}
      >
        <div className="flex flex-1 flex-col">
          <SectionHeadingText>{title}</SectionHeadingText>
          {children}
        </div>
        {imgSrc && (
          <div className="flex-1" aria-hidden>
            <img
              src={imgSrc}
              alt={description ?? 'Feature description'}
              width={600}
              height={400}
              className="w-full"
            />
          </div>
        )}
      </div>
    </LandingSection>
  )
}
