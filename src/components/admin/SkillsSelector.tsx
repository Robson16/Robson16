interface SkillOption {
  id: string
  name?: string
}

interface SkillsSelectorProps {
  skills: SkillOption[]
  defaultSelectedIds?: string[]
  disabled?: boolean
  label?: string
}

export default function SkillsSelector({
  skills,
  defaultSelectedIds = [],
  disabled = false,
  label = 'Skills & Technologies',
}: SkillsSelectorProps) {
  const selectedSet = new Set(defaultSelectedIds)

  return (
    <div className="flex flex-col gap-2">
      <label className="text-zinc-300">{label}</label>
      <div className="grid max-h-48 grid-cols-2 gap-2 overflow-y-auto rounded border border-zinc-700 bg-zinc-900 p-4 md:grid-cols-3">
        {skills.map((skill) => (
          <label
            key={skill.id}
            className="flex cursor-pointer items-center gap-2 text-sm text-zinc-300"
          >
            <input
              type="checkbox"
              name="skills"
              value={skill.id}
              defaultChecked={selectedSet.has(skill.id)}
              disabled={disabled}
              className="accent-emerald-600"
            />
            {skill.name}
          </label>
        ))}
      </div>
    </div>
  )
}
