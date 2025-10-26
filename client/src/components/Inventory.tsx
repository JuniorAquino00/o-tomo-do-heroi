import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Loader2, Package, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface InventoryProps {
  characterId: string;
  isMaster?: boolean;
}

export default function Inventory({ characterId, isMaster = false }: InventoryProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [itemName, setItemName] = useState("");
  const [itemDescription, setItemDescription] = useState("");
  const [itemType, setItemType] = useState<string>("other");

  const { data: items, refetch } = trpc.extended.items.list.useQuery({ characterId });

  const createMutation = trpc.extended.items.create.useMutation({
    onSuccess: () => {
      setIsDialogOpen(false);
      setItemName("");
      setItemDescription("");
      setItemType("other");
      refetch();
      toast.success("Item adicionado ao inventário!");
    },
  });

  const deleteMutation = trpc.extended.items.delete.useMutation({
    onSuccess: () => {
      refetch();
      toast.success("Item removido!");
    },
  });

  const handleCreate = () => {
    if (itemName.trim()) {
      createMutation.mutate({
        characterId,
        name: itemName,
        description: itemDescription,
        itemType: itemType as any,
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Package className="h-5 w-5" />
              Inventário
            </CardTitle>
            <CardDescription>{items?.length || 0} itens</CardDescription>
          </div>
            {isMaster && (
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Item (Mestre)
                  </Button>
                </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Adicionar Item</DialogTitle>
                <DialogDescription>
                  Adicione um novo item ao seu inventário
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="itemName">Nome do Item</Label>
                  <Input
                    id="itemName"
                    placeholder="Ex: Espada Longa"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="itemType">Tipo</Label>
                  <Select value={itemType} onValueChange={setItemType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weapon">Arma</SelectItem>
                      <SelectItem value="armor">Armadura</SelectItem>
                      <SelectItem value="potion">Poção</SelectItem>
                      <SelectItem value="tool">Ferramenta</SelectItem>
                      <SelectItem value="treasure">Tesouro</SelectItem>
                      <SelectItem value="other">Outro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="itemDesc">Descrição (opcional)</Label>
                  <Textarea
                    id="itemDesc"
                    placeholder="Descreva o item..."
                    value={itemDescription}
                    onChange={(e) => setItemDescription(e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleCreate} disabled={createMutation.isPending}>
                  {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Adicionar
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
            )}
        </div>
      </CardHeader>
      <CardContent>
        {items && items.length > 0 ? (
          <div className="grid grid-cols-1 gap-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors"
              >
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-16 h-16 rounded object-cover flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm truncate">{item.name}</h4>
                  {item.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                      {item.description}
                    </p>
                  )}
                  <span className="text-xs text-muted-foreground capitalize">
                    {item.itemType}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="flex-shrink-0"
                  onClick={() => deleteMutation.mutate({ itemId: item.id })}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Inventário vazio</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

