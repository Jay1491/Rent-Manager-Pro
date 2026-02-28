import { useState } from "react";
import { useRoute } from "wouter";
import { ArrowLeft, Plus, Users, LayoutGrid, Trash2, Pencil } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePg } from "@/hooks/use-pgs";
import { useRoomTypes, useCreateRoomType, useDeleteRoomType, useUpdateRoomType } from "@/hooks/use-room-types";
import { insertRoomTypeSchema, roomTypeEnum } from "@shared/schema";
import { Badge } from "@/components/ui/badge";

// Extend schema for form to handle string to number coercion for rent Options
const formSchema = z.object({
  type: z.enum(roomTypeEnum.enumValues),
  capacity: z.coerce.number().min(1, "Capacity must be at least 1"),
  monthlyRent: z.coerce.number().min(1, "Rent is required"),
});

export default function PgDetailsPage() {
  const [, params] = useRoute("/pgs/:id");
  const pgId = params?.id || "";
  
  const { data: pg, isLoading: isPgLoading } = usePg(pgId);
  const { data: roomTypes, isLoading: isRoomsLoading } = useRoomTypes(pgId);
  
  const createRoomType = useCreateRoomType(pgId);
  const updateRoomType = useUpdateRoomType();
  const deleteRoomType = useDeleteRoomType();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<any>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: "AC",
      capacity: 1,
      monthlyRent: 1000,
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    const payload = {
      type: data.type,
      capacity: Number(data.capacity),
      rentOptions: { monthly: Number(data.monthlyRent) },
    };

    try {
      if (editingRoom) {
        await updateRoomType.mutateAsync({ id: editingRoom.id, data: payload });
      } else {
        await createRoomType.mutateAsync(payload);
      }
      setIsDialogOpen(false);
      setEditingRoom(null);
      form.reset({ type: "AC", capacity: 1, monthlyRent: 1000 });
    } catch (error: any) {
      console.error("Submission failed:", error);
    }
  };

  if (isPgLoading) return <div className="p-8 text-center">Loading PG details...</div>;
  if (!pg) return <div className="p-8 text-center text-destructive">PG not found.</div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => window.history.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{pg.name}</h1>
          <p className="text-muted-foreground mt-1">{pg.location}</p>
        </div>
      </div>

      <div className="flex items-center justify-between border-b border-border pb-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <LayoutGrid className="h-5 w-5 text-primary" /> Room Configurations
        </h2>
        
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingRoom(null);
            form.reset({ type: "AC", capacity: 1, monthlyRent: 1000 });
          }
        }}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary">
              <Plus className="mr-2 h-4 w-4" /> Add Room Type
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingRoom ? 'Edit Room Type' : 'Add Room Configuration'}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {roomTypeEnum.enumValues.map((type) => (
                              <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="capacity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Capacity (Beds)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            onChange={(e) => field.onChange(e.target.value === "" ? "" : Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="monthlyRent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monthly Rent (₹)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={(e) => field.onChange(e.target.value === "" ? "" : Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end pt-4">
                  <Button 
                    type="submit"
                    disabled={createRoomType.isPending || updateRoomType.isPending}
                  >
                    {createRoomType.isPending || updateRoomType.isPending ? "Saving..." : "Save Configuration"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isRoomsLoading ? (
        <div>Loading configurations...</div>
      ) : !roomTypes?.length ? (
        <div className="text-center py-12 bg-muted/20 rounded-xl border border-border border-dashed">
          <p className="text-muted-foreground">No room configurations added yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {roomTypes.map((rt) => (
            <Card key={rt.id} className="border-border shadow-sm">
              <CardHeader className="pb-3 flex flex-row items-start justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    {rt.type} Room
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {rt.capacity} Sharer{rt.capacity > 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex flex-col gap-2 items-end">
                   <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                    ₹{(rt.rentOptions as any)?.monthly}/mo
                  </Badge>
                  <div className="flex gap-1 mt-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 text-muted-foreground"
                      onClick={() => {
                        setEditingRoom(rt);
                        form.reset({
                          type: rt.type as any,
                          capacity: rt.capacity,
                          monthlyRent: (rt.rentOptions as any)?.monthly || 0
                        });
                        setIsDialogOpen(true);
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 text-destructive hover:bg-destructive/10"
                      onClick={() => {
                        if(confirm('Delete this room configuration?')) deleteRoomType.mutate(rt.id);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
