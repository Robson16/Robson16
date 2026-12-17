interface SkillOption {
  id: string
  name?: string
}

interface SkillsSelectorProps {
  skills: SkillOption[]
  selectedIds?: string[]
  onChange?: (nextIds: string[]) => void
  disabled?: boolean
  label?: string
}

export default function SkillsSelector({
  skills,
  selectedIds = [],
  onChange,
  disabled = false,
  label = 'Skills & Technologies',
}: SkillsSelectorProps) {
  const selectedSet = new Set(selectedIds)

  const handleToggle = (skillId: string, checked: boolean) => {
    const nextIds = checked
      ? Array.from(new Set([...selectedIds, skillId]))
      : selectedIds.filter((id) => id !== skillId)

    onChange?.(nextIds)
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-zinc-300">{label}</label>
      <div className="grid max-h-48 grid-cols-2 gap-2 overflow-y-auto rounded border border-zinc-700 bg-zinc-900 p-4 md:grid-cols-3">
        {skills.map((skill) => {
          const isChecked = selectedSet.has(skill.id)

          return (
            <label
              key={skill.id}
              className="flex cursor-pointer items-center gap-2 text-sm text-zinc-300"
            >
              <input
                type="checkbox"
                checked={isChecked}
                disabled={disabled}
                onChange={(event) =>
                  handleToggle(skill.id, event.target.checked)
                }
                className="accent-emerald-600"
              />
              {skill.name}
            </label>
          )
        })}
      </div>
    </div>
  )
}
