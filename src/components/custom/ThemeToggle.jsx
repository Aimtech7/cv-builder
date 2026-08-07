import React, { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon, Laptop, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

export function ThemeToggle({ className = '', variant = 'outline', size = 'sm', showLabel = false }) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? resolvedTheme || theme : 'light';
  const isDark = currentTheme === 'dark';

  if (!mounted) {
    return (
      <Button
        variant={variant}
        size={showLabel ? 'sm' : 'icon'}
        className={`relative rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 ${
          showLabel ? 'px-3 py-1.5 h-9 gap-2' : 'h-9 w-9'
        } ${className}`}
        disabled
      >
        <Sun className="h-4 w-4 text-amber-500" />
      </Button>
    );
  }

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant={variant}
            size={showLabel ? 'sm' : 'icon'}
            className={`relative rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-all cursor-pointer ${
              showLabel ? 'px-3 py-1.5 h-9 gap-2' : 'h-9 w-9'
            }`}
            title={`Current theme: ${theme || 'system'}`}
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-amber-500" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-sky-400" />
            {showLabel && (
              <span className="text-xs font-semibold capitalize">
                {isDark ? 'Dark' : 'Light'} Mode
              </span>
            )}
            <span className="sr-only">Toggle theme</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-1 z-50">
          <div className="px-2 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Theme Options
          </div>
          <DropdownMenuSeparator className="my-1 border-slate-100 dark:border-slate-800" />
          <DropdownMenuItem
            onSelect={() => setTheme('light')}
            className={`flex items-center justify-between cursor-pointer text-xs rounded-lg px-2.5 py-1.5 transition-colors ${
              theme === 'light' ? 'bg-primary/10 text-primary font-semibold' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-amber-500" />
              <span>Light Mode</span>
            </div>
            {(theme === 'light' || (!theme && resolvedTheme === 'light')) && <Check className="h-3.5 w-3.5 text-primary" />}
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => setTheme('dark')}
            className={`flex items-center justify-between cursor-pointer text-xs rounded-lg px-2.5 py-1.5 transition-colors ${
              theme === 'dark' ? 'bg-primary/10 text-primary font-semibold' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <Moon className="h-4 w-4 text-sky-400" />
              <span>Dark Mode</span>
            </div>
            {theme === 'dark' && <Check className="h-3.5 w-3.5 text-primary" />}
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => setTheme('system')}
            className={`flex items-center justify-between cursor-pointer text-xs rounded-lg px-2.5 py-1.5 transition-colors ${
              theme === 'system' ? 'bg-primary/10 text-primary font-semibold' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <Laptop className="h-4 w-4 text-slate-500" />
              <span>System</span>
            </div>
            {theme === 'system' && <Check className="h-3.5 w-3.5 text-primary" />}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default ThemeToggle;

