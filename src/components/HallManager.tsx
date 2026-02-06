'use client';

import React, { useState, useTransition, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, parseISO, startOfDay } from 'date-fns';
import { de } from 'date-fns/locale';
import { createBooking, updateBookingCheckout, deleteBooking, type Booking } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Calendar as CalendarIcon, LogIn, LogOut, Trash2, Users, AlertTriangle, ChevronRight, ChevronLeft, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const HALLS = ["Turnhalle Jahnstraße", "Dreifachturnhalle", "Turnhalle Esch"];

interface HallManagerProps {
    initialBookings: Booking[];
}

export function HallManager({ initialBookings }: HallManagerProps) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'dashboard' | 'calendar'>('dashboard');
    const [selectedHall, setSelectedHall] = useState(HALLS[0]);
    const [isPending, startTransition] = useTransition();

    // Filter bookings for selected hall
    const bookings = initialBookings.filter(b => b.hall_id === selectedHall);
    const activeBookings = bookings.filter(b => !b.check_out);

    // Check-in Form State
    const [groupName, setGroupName] = useState('');
    const [checkInDate, setCheckInDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [checkInTime, setCheckInTime] = useState(format(new Date(), 'HH:mm'));

    // Checkout Form State (keyed by booking ID)
    const [checkoutData, setCheckoutData] = useState<Record<number, { damage: string, count: string, date: string, time: string }>>({});

    // Calendar State
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDay, setSelectedDay] = useState<Date>(new Date());

    const handleCreateBooking = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!groupName || !checkInDate || !checkInTime) return;

        const isoDateTime = new Date(`${checkInDate}T${checkInTime}`).toISOString();

        startTransition(async () => {
            const formData = new FormData();
            formData.append('hall_id', selectedHall);
            formData.append('group_name', groupName);
            formData.append('check_in', isoDateTime);

            await createBooking(formData);
            setGroupName('');
            // Reset time to now
            setCheckInDate(format(new Date(), 'yyyy-MM-dd'));
            setCheckInTime(format(new Date(), 'HH:mm'));
            router.refresh();
        });
    };

    const handleCheckout = async (id: number) => {
        // Default to current date if not set in state, but time MUST be set by user or we default locally?
        // User requirement: "Uhrzeit des Ausscheckens soll nicht vorbelegt werden."
        // This implies we should block checkout if empty, or just take what's there.
        // Let's enforce input.
        const data = checkoutData[id];

        if (!data?.time) {
            alert("Bitte geben Sie eine Uhrzeit für das Auschecken ein.");
            return;
        }

        const dateToUse = data.date || format(new Date(), 'yyyy-MM-dd');
        const isoDateTime = new Date(`${dateToUse}T${data.time}`).toISOString();

        startTransition(async () => {
            const formData = new FormData();
            formData.append('check_out', isoDateTime);
            formData.append('participant_count', data.count || '0');
            formData.append('damage_report', data.damage || '');

            await updateBookingCheckout(id, formData);
            setCheckoutData(prev => {
                const next = { ...prev };
                delete next[id];
                return next;
            });
            router.refresh();
        });
    };

    const getCheckoutState = (id: number) => {
        return checkoutData[id] || {
            damage: '',
            count: '0',
            date: format(new Date(), 'yyyy-MM-dd'),
            time: ''
        };
    };

    const updateCheckoutState = (id: number, field: string, value: string) => {
        setCheckoutData(prev => ({
            ...prev,
            [id]: {
                ...getCheckoutState(id),
                [field]: value
            }
        }));
    };

    const handleDelete = async (id: number) => {
        startTransition(async () => {
            await deleteBooking(id);
            router.refresh();
        });
    };

    // Calendar Helpers
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

    const getBookingsForDay = (day: Date) => {
        return bookings.filter(b => isSameDay(parseISO(b.check_in), day));
    };

    const timeString = (iso: string) => format(parseISO(iso), 'HH:mm', { locale: de });

    return (
        <div className="w-full max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header & Hall Selection */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-background/60 backdrop-blur-md p-4 rounded-xl border shadow-sm sticky top-2 z-10 mx-2">
                <div className="flex items-center gap-2">
                    <MapPin className="text-primary w-5 h-5" />
                    <select
                        className="bg-transparent font-bold text-xl outline-none cursor-pointer hover:opacity-80 transition-opacity"
                        value={selectedHall}
                        onChange={(e) => setSelectedHall(e.target.value)}
                    >
                        {HALLS.map(hall => <option key={hall} value={hall}>{hall}</option>)}
                    </select>
                </div>

                <div className="flex bg-secondary/50 p-1 rounded-lg">
                    <button
                        onClick={() => setActiveTab('dashboard')}
                        className={cn("px-4 py-2 rounded-md text-sm font-medium transition-all", activeTab === 'dashboard' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground")}
                    >
                        Dashboard
                    </button>
                    <button
                        onClick={() => setActiveTab('calendar')}
                        className={cn("px-4 py-2 rounded-md text-sm font-medium transition-all", activeTab === 'calendar' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground")}
                    >
                        Kalender
                    </button>
                </div>
            </div>

            {activeTab === 'dashboard' && (
                <div className="grid gap-6 md:grid-cols-2">
                    {/* Check In Card */}
                    <Card className="border-t-4 border-t-primary">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <LogIn className="w-5 h-5 text-primary" /> Check-In
                            </CardTitle>
                            <CardDescription>Neue Trainingseinheit starten</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleCreateBooking} className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Gruppe / Team</Label>
                                    <Input
                                        placeholder="z.B. Jugendtraining"
                                        value={groupName}
                                        onChange={(e) => setGroupName(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Datum</Label>
                                        <Input
                                            type="date"
                                            value={checkInDate}
                                            onChange={(e) => setCheckInDate(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Uhrzeit</Label>
                                        <Input
                                            type="time"
                                            value={checkInTime}
                                            onChange={(e) => setCheckInTime(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                                <Button type="submit" className="w-full" disabled={isPending}>
                                    {isPending ? 'Wird gespeichert...' : 'Jetzt einchecken'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Active Sessions */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg flex items-center gap-2 px-2">
                            <Users className="w-5 h-5 text-green-500" /> Aktive Einheiten
                            <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">{activeBookings.length}</span>
                        </h3>
                        {activeBookings.length === 0 ? (
                            <div className="text-muted-foreground text-center py-10 border rounded-xl border-dashed">
                                Keine aktiven Einheiten in {selectedHall}.
                            </div>
                        ) : (
                            activeBookings.map(booking => {
                                const state = getCheckoutState(booking.id);
                                return (
                                    <Card key={booking.id} className="glass-card overflow-hidden">
                                        <CardHeader className="pb-3 bg-secondary/30">
                                            <CardTitle className="text-base flex justify-between items-center">
                                                {booking.group_name}
                                                <span className="text-sm font-normal text-muted-foreground">{timeString(booking.check_in)} Uhr</span>
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="pt-4 space-y-4 bg-background/50">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label className="text-xs">Checkout Datum</Label>
                                                    <Input
                                                        type="date"
                                                        className="h-8"
                                                        value={state.date}
                                                        onChange={(e) => updateCheckoutState(booking.id, 'date', e.target.value)}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label className="text-xs">Checkout Zeit</Label>
                                                    <Input
                                                        type="time"
                                                        className={cn("h-8", !state.time && "border-primary/50 bg-primary/5")}
                                                        value={state.time}
                                                        onChange={(e) => updateCheckoutState(booking.id, 'time', e.target.value)}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label className="text-xs">Teilnehmer</Label>
                                                    <Input
                                                        type="number"
                                                        placeholder="Anzahl"
                                                        className="h-8"
                                                        value={state.count}
                                                        onChange={(e) => updateCheckoutState(booking.id, 'count', e.target.value)}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label className="text-xs">Schäden / Mängel</Label>
                                                    <Input
                                                        placeholder="Alles okay"
                                                        className="h-8"
                                                        value={state.damage}
                                                        onChange={(e) => updateCheckoutState(booking.id, 'damage', e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                        </CardContent>
                                        <CardFooter className="bg-secondary/30 py-3 flex justify-end gap-2">
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        disabled={isPending}
                                                        className="h-8"
                                                    >
                                                        <Trash2 className="w-3 h-3" />
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Eintrag löschen?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            Möchten Sie "{booking.group_name}" wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDelete(booking.id)} className="bg-destructive hover:bg-destructive/90">
                                                            Löschen
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>

                                            <Button
                                                size="sm"
                                                onClick={() => handleCheckout(booking.id)}
                                                disabled={isPending || !state.time}
                                                title={!state.time ? "Bitte Uhrzeit eingeben" : "Auschecken"}
                                            >
                                                Auschecken
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                )
                            })
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'calendar' && (
                <div className="flex flex-col md:flex-row gap-6 h-[700px]">
                    {/* Calendar Grid - Left Side */}
                    <Card className="flex-1 glass p-6 overflow-hidden flex flex-col">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold font-mono">
                                {format(currentDate, 'MMMM yyyy', { locale: de })}
                            </h2>
                            <div className="flex gap-1">
                                <Button variant="outline" size="icon" onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))}>
                                    <ChevronLeft className="w-4 h-4" />
                                </Button>
                                <Button variant="outline" size="icon" onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))}>
                                    <ChevronRight className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => {
                                    const now = new Date();
                                    setCurrentDate(now);
                                    setSelectedDay(now);
                                }}>Heute</Button>
                            </div>
                        </div>

                        <div className="grid grid-cols-7 gap-1 text-center font-bold text-muted-foreground text-sm mb-2">
                            {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(d => <div key={d}>{d}</div>)}
                        </div>
                        <div className="grid grid-cols-7 gap-2 flex-1 auto-rows-fr">
                            {monthDays.map(day => {
                                const dayBookings = getBookingsForDay(day);
                                const isSelected = isSameDay(day, selectedDay);
                                const isCurrent = isToday(day);

                                return (
                                    <button
                                        key={day.toISOString()}
                                        onClick={() => setSelectedDay(day)}
                                        className={cn(
                                            "rounded-xl p-2 flex flex-col items-center justify-between transition-all relative border",
                                            isSelected ? "bg-primary text-primary-foreground border-primary scale-105 shadow-xl ring-2 ring-primary ring-offset-2" : "bg-card/50 hover:bg-muted border-transparent",
                                            !isSelected && isCurrent && "border-primary/50 text-primary",
                                            "min-h-[60px]"
                                        )}
                                    >
                                        <span className={cn("text-sm", isSelected ? "opacity-100" : "opacity-70")}>{format(day, 'd')}</span>
                                        <div className="flex gap-0.5 mt-1 flex-wrap justify-center w-full px-1">
                                            {dayBookings.slice(0, 5).map(b => (
                                                <div
                                                    key={b.id}
                                                    className={cn(
                                                        "w-1.5 h-1.5 rounded-full",
                                                        b.check_out ? "bg-green-500" : "bg-red-500 animate-pulse",
                                                        isSelected && "bg-white"
                                                    )}
                                                />
                                            ))}
                                            {dayBookings.length > 5 && <span className="text-[8px] leading-3">+</span>}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </Card>

                    {/* Day Details - Right Side */}
                    <Card className="md:w-80 glass flex flex-col">
                        <CardHeader className="border-b bg-muted/20">
                            <CardTitle>{format(selectedDay, 'EEEE, d. MMMM', { locale: de })}</CardTitle>
                            <CardDescription>{getBookingsForDay(selectedDay).length} Einträge</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-1 overflow-auto p-4 space-y-3">
                            {getBookingsForDay(selectedDay).length === 0 ? (
                                <div className="text-center py-10 text-muted-foreground opacity-50">
                                    Keine Buchungen
                                </div>
                            ) : (
                                getBookingsForDay(selectedDay).map(b => (
                                    <div key={b.id} className="flex flex-col gap-1 p-3 rounded-lg bg-secondary/50 border hover:border-primary/50 transition-colors group relative">
                                        <div className="flex justify-between items-start">
                                            <span className="font-semibold">{b.group_name}</span>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="text-muted-foreground hover:text-destructive transition-colors p-1"
                                                        title="Löschen"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Eintrag löschen?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            Möchten Sie "{b.group_name}" wirklich löschen?
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDelete(b.id)} className="bg-destructive hover:bg-destructive/90">
                                                            Löschen
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </div>
                                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                                            <div className="flex items-center gap-1">
                                                <LogIn className="w-3 h-3" /> {timeString(b.check_in)}
                                            </div>
                                            -
                                            <div className="flex items-center gap-1">
                                                <LogOut className="w-3 h-3" /> {b.check_out ? timeString(b.check_out) : 'Aktiv'}
                                            </div>
                                        </div>
                                        {(b.participant_count || b.damage_report) && (
                                            <div className="mt-2 pt-2 border-t border-dashed flex gap-3 text-xs">
                                                {b.participant_count && <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {b.participant_count}</span>}
                                                {b.damage_report && <span className="flex items-center gap-1 text-orange-500 font-medium"><AlertTriangle className="w-3 h-3" /> {b.damage_report}</span>}
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}
