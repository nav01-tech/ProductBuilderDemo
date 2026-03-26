import { CATEGORIES } from '../data/categories'
import { CategoryId } from '../types'
import { cn } from '../lib/utils'
import { Button } from './ui/Button'

interface Props {
  onSelect: (id: CategoryId) => void
  onBack: () => void
}

const colorMap: Record<string, string> = {
  blue: 'border-blue-200 hover:border-blue-400 hover:bg-blue-50',
  purple: 'border-purple-200 hover:border-purple-400 hover:bg-purple-50',
  green: 'border-green-200 hover:border-green-400 hover:bg-green-50',
}

const pillColorMap: Record<string, string> = {
  blue: 'bg-blue-100 text-blue-700',
  purple: 'bg-purple-100 text-purple-700',
  green: 'bg-green-100 text-green-700',
}

export function CategorySelect({ onSelect, onBack }: Props) {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 flex flex-col">
      {/* Header */}
      <div className="max-w-lg mx-auto w-full mb-8">
        <Button variant="ghost" size="sm" onClick={onBack} className="mb-4">
          ← Back
        </Button>
        <h1 className="text-3xl font-extrabold text-slate-900">Pick a category</h1>
        <p className="text-slate-500 mt-1">Choose the one that fits your meeting best.</p>
      </div>

      {/* Category cards */}
      <div className="max-w-lg mx-auto w-full space-y-4">
        {CATEGORIES.map(category => (
          <button
            key={category.id}
            onClick={() => onSelect(category.id)}
            className={cn(
              'w-full text-left p-5 rounded-2xl border-2 bg-white',
              'transition-all duration-150 active:scale-98',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-green-400',
              colorMap[category.color] ?? colorMap.blue
            )}
          >
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl">{category.icon}</span>
              <div>
                <p className="font-bold text-slate-900">{category.name}</p>
                <p className="text-sm text-slate-500">{category.description}</p>
              </div>
            </div>
            {/* Sample word pills */}
            <div className="flex flex-wrap gap-1.5 mt-3 overflow-hidden max-h-8">
              {category.words.slice(0, 4).map(word => (
                <span
                  key={word}
                  className={cn(
                    'text-xs px-2 py-0.5 rounded-full font-medium',
                    pillColorMap[category.color] ?? pillColorMap.blue
                  )}
                >
                  {word}
                </span>
              ))}
              <span className="text-xs text-slate-400 px-1 py-0.5">
                +{category.words.length - 4} more
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
