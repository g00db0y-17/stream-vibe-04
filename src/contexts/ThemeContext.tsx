import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

export interface ThemeDefinition {
  id: string;
  name: string;
  version: string;
  author: string;
  variables: Record<string, string>;
}

export const themes: ThemeDefinition[] = [
  {
    id: "default",
    name: "Default",
    version: "v1.0",
    author: "StreamVault",
    variables: {
      "--background": "220 15% 7%",
      "--foreground": "0 0% 95%",
      "--card": "220 15% 11%",
      "--card-foreground": "0 0% 95%",
      "--popover": "220 15% 11%",
      "--popover-foreground": "0 0% 95%",
      "--primary": "4 90% 58%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "220 15% 16%",
      "--secondary-foreground": "0 0% 85%",
      "--muted": "220 12% 18%",
      "--muted-foreground": "220 10% 55%",
      "--accent": "4 90% 58%",
      "--accent-foreground": "0 0% 100%",
      "--destructive": "0 84% 60%",
      "--destructive-foreground": "0 0% 100%",
      "--border": "220 12% 18%",
      "--input": "220 12% 18%",
      "--ring": "4 90% 58%",
    },
  },
  {
    id: "ocean",
    name: "Ocean Blue",
    version: "v1.0",
    author: "StreamVault",
    variables: {
      "--background": "210 20% 6%",
      "--foreground": "210 10% 95%",
      "--card": "210 20% 10%",
      "--card-foreground": "210 10% 95%",
      "--popover": "210 20% 10%",
      "--popover-foreground": "210 10% 95%",
      "--primary": "200 85% 50%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "210 18% 15%",
      "--secondary-foreground": "210 10% 85%",
      "--muted": "210 15% 18%",
      "--muted-foreground": "210 10% 50%",
      "--accent": "200 85% 50%",
      "--accent-foreground": "0 0% 100%",
      "--destructive": "0 84% 60%",
      "--destructive-foreground": "0 0% 100%",
      "--border": "210 15% 18%",
      "--input": "210 15% 18%",
      "--ring": "200 85% 50%",
    },
  },
  {
    id: "emerald",
    name: "Emerald",
    version: "v1.0",
    author: "StreamVault",
    variables: {
      "--background": "160 15% 6%",
      "--foreground": "160 5% 95%",
      "--card": "160 15% 10%",
      "--card-foreground": "160 5% 95%",
      "--popover": "160 15% 10%",
      "--popover-foreground": "160 5% 95%",
      "--primary": "160 84% 39%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "160 12% 15%",
      "--secondary-foreground": "160 5% 85%",
      "--muted": "160 10% 18%",
      "--muted-foreground": "160 8% 50%",
      "--accent": "160 84% 39%",
      "--accent-foreground": "0 0% 100%",
      "--destructive": "0 84% 60%",
      "--destructive-foreground": "0 0% 100%",
      "--border": "160 10% 18%",
      "--input": "160 10% 18%",
      "--ring": "160 84% 39%",
    },
  },
  {
    id: "purple",
    name: "Royal Purple",
    version: "v1.0",
    author: "StreamVault",
    variables: {
      "--background": "270 15% 7%",
      "--foreground": "270 5% 95%",
      "--card": "270 15% 11%",
      "--card-foreground": "270 5% 95%",
      "--popover": "270 15% 11%",
      "--popover-foreground": "270 5% 95%",
      "--primary": "270 76% 55%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "270 12% 16%",
      "--secondary-foreground": "270 5% 85%",
      "--muted": "270 10% 18%",
      "--muted-foreground": "270 8% 50%",
      "--accent": "270 76% 55%",
      "--accent-foreground": "0 0% 100%",
      "--destructive": "0 84% 60%",
      "--destructive-foreground": "0 0% 100%",
      "--border": "270 10% 18%",
      "--input": "270 10% 18%",
      "--ring": "270 76% 55%",
    },
  },
  {
    id: "sunset",
    name: "Sunset",
    version: "v1.0",
    author: "StreamVault",
    variables: {
      "--background": "20 15% 7%",
      "--foreground": "30 10% 95%",
      "--card": "20 15% 11%",
      "--card-foreground": "30 10% 95%",
      "--popover": "20 15% 11%",
      "--popover-foreground": "30 10% 95%",
      "--primary": "25 95% 53%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "20 12% 16%",
      "--secondary-foreground": "30 8% 85%",
      "--muted": "20 10% 18%",
      "--muted-foreground": "20 8% 50%",
      "--accent": "25 95% 53%",
      "--accent-foreground": "0 0% 100%",
      "--destructive": "0 84% 60%",
      "--destructive-foreground": "0 0% 100%",
      "--border": "20 10% 18%",
      "--input": "20 10% 18%",
      "--ring": "25 95% 53%",
    },
  },
  {
    id: "rose",
    name: "Rose Pink",
    version: "v1.0",
    author: "StreamVault",
    variables: {
      "--background": "340 15% 7%",
      "--foreground": "340 5% 95%",
      "--card": "340 15% 11%",
      "--card-foreground": "340 5% 95%",
      "--popover": "340 15% 11%",
      "--popover-foreground": "340 5% 95%",
      "--primary": "340 82% 52%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "340 12% 16%",
      "--secondary-foreground": "340 5% 85%",
      "--muted": "340 10% 18%",
      "--muted-foreground": "340 8% 50%",
      "--accent": "340 82% 52%",
      "--accent-foreground": "0 0% 100%",
      "--destructive": "0 84% 60%",
      "--destructive-foreground": "0 0% 100%",
      "--border": "340 10% 18%",
      "--input": "340 10% 18%",
      "--ring": "340 82% 52%",
    },
  },
];

interface ThemeContextType {
  activeTheme: string;
  setTheme: (id: string) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  activeTheme: "default",
  setTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

const applyTheme = (themeId: string) => {
  const theme = themes.find((t) => t.id === themeId);
  if (!theme) return;
  const root = document.documentElement;
  Object.entries(theme.variables).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
};

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [activeTheme, setActiveTheme] = useState(() => {
    return localStorage.getItem("sv-theme") || "default";
  });

  useEffect(() => {
    applyTheme(activeTheme);
  }, [activeTheme]);

  const setTheme = (id: string) => {
    setActiveTheme(id);
    localStorage.setItem("sv-theme", id);
    applyTheme(id);
  };

  return (
    <ThemeContext.Provider value={{ activeTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
