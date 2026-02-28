import { useState } from "react";
import { Link } from "wouter";
import { Plus, MapPin, Building, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { usePgs, useCreatePg, useDeletePg, useUpdatePg } from "@/hooks/use-pgs";
import { insertPgSchema } from "@shared/schema";

export default function PgsPage() {
  const { data: pgs, isLoading } = usePgs();
  const createPg = useCreatePg();
  const updatePg = useUpdatePg();
  const deletePg = useDeletePg();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingPg, setEditingPg] = useState<any>(null);

  const form = useForm<z.infer<typeof insertPgSchema>>({
    resolver: zodResolver(insertPgSchema),
    defaultValues: {
      name: "",
      location: "",
    },
  });

  const onSubmit = (data: z.infer<typeof insertPgSchema>) => {
    if (editingPg) {
      updatePg.mutate({ id: editingPg.id, data }, {
        onSuccess: () => {
          setEditingPg(null);
          form.reset();
        }
      });
    } else {
      createPg.mutate(data, {
        onSuccess: () => {
          setIsCreateOpen(false);
          form.reset();
        }
      });
    }
  };

  const handleEdit = (pg: any) => {
    setEditingPg(pg);
    form.reset({ name: pg.name, location: pg.location });
  };

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading properties...</div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Properties</h1>
          <p className="text-muted-foreground mt-1">Manage your Paying Guest accommodations.</p>
        </div>

        <Dialog open={isCreateOpen || !!editingPg} onOpenChange={(open) => {
          if (!open) {
            setIsCreateOpen(false);
            setEditingPg(null);
            form.reset({ name: "", location: "" });
          } else {
            setIsCreateOpen(true);
          }
        }}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" /> Add Property
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingPg ? 'Edit Property' : 'Add New Property'}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Property Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Sunrise PG" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location / Address</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Koramangala, Bangalore" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={createPg.isPending || updatePg.isPending}>
                    {createPg.isPending || updatePg.isPending ? "Saving..." : "Save Property"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {!pgs?.length ? (
        <div className="text-center py-24 bg-card rounded-xl border border-border border-dashed">
          <Building className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">No properties yet</h3>
          <p className="text-muted-foreground mt-2">Add your first PG to start managing rooms and tenants.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pgs.map((pg) => (
            <Card key={pg.id} className="group overflow-hidden border-border/50 hover:border-primary/30 hover:shadow-lg transition-all duration-300">
              <CardHeader className="bg-muted/30 pb-4 relative">
                <div className="absolute top-4 right-4">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(pg)}>
                        <Pencil className="mr-2 h-4 w-4" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-destructive focus:text-destructive"
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this PG? All related data will be lost.')) {
                            deletePg.mutate(pg.id);
                          }
                        }}
                      >
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <CardTitle className="text-xl flex items-center gap-2 pr-8">
                  <Building className="h-5 w-5 text-primary" />
                  <span className="truncate">{pg.name}</span>
                </CardTitle>
                <div className="flex items-center text-sm text-muted-foreground mt-2">
                  <MapPin className="mr-1.5 h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{pg.location}</span>
                </div>
              </CardHeader>
              <CardContent className="pt-6 pb-2">
                <div className="text-xs text-muted-foreground">
                  Added on {pg.createdAt ? format(new Date(pg.createdAt), 'MMM d, yyyy') : 'N/A'}
                </div>
              </CardContent>
              <CardFooter className="pt-2 pb-4">
                <Button variant="outline" className="w-full group-hover:border-primary/50 group-hover:text-primary transition-colors" asChild>
                  <Link href={`/pgs/${pg.id}`}>Manage Rooms</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
