import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { User } from "lucide-react";

interface CharacterSheetProps {
  character: {
    name: string;
    portraitUrl?: string | null;
    race?: string | null;
    class?: string | null;
    level?: string | null;
    hp?: string | null;
    maxHp?: string | null;
    ac?: string | null;
    experience?: string | null;
  };
}

export default function CharacterSheet({ character }: CharacterSheetProps) {
  const hp = parseInt(character.hp || "10");
  const maxHp = parseInt(character.maxHp || "10");
  const hpPercent = (hp / maxHp) * 100;
  const level = parseInt(character.level || "1");
  const xp = parseInt(character.experience || "0");
  const xpForNextLevel = level * 1000; // Simplificado
  const xpPercent = (xp / xpForNextLevel) * 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Personagem</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Retrato */}
        <div className="flex flex-col items-center">
          {character.portraitUrl ? (
            <img
              src={character.portraitUrl}
              alt={character.name}
              className="w-32 h-32 rounded-full object-cover border-4 border-primary/20"
            />
          ) : (
            <div className="w-32 h-32 rounded-full bg-muted flex items-center justify-center border-4 border-primary/20">
              <User className="h-16 w-16 text-muted-foreground" />
            </div>
          )}
          <h3 className="font-bold text-lg mt-3">{character.name}</h3>
          {(character.race || character.class) && (
            <p className="text-sm text-muted-foreground">
              {character.race} {character.class}
            </p>
          )}
        </div>

        {/* Nível e XP */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="font-medium">Nível {level}</span>
            <span className="text-muted-foreground">{xp} / {xpForNextLevel} XP</span>
          </div>
          <Progress value={xpPercent} className="h-2" />
        </div>

        {/* HP */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="font-medium">Pontos de Vida</span>
            <span className="text-muted-foreground">{hp} / {maxHp}</span>
          </div>
          <Progress 
            value={hpPercent} 
            className="h-3"
          />
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold">{character.ac || "10"}</div>
            <div className="text-xs text-muted-foreground">Classe de Armadura</div>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold">{level}</div>
            <div className="text-xs text-muted-foreground">Nível</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

