interface FeatureGridItemProps {
  image?: string
  title: string
  description: string
}

export const FeatureGridItem = ({
  image,
  title,
  description,
}: FeatureGridItemProps) => {
  return (
    <div className="flex flex-col gap-4">
      {image && (
        <img
          src={image}
          alt={description}
          width={48}
          height={48}
          aria-hidden
          className="max-w-[3rem]"
        />
      )}
      <h4 className="text-lg font-semibold text-foreground">{title}</h4>
      <p className="text-base text-muted-foreground">{description}</p>
    </div>
  )
}
