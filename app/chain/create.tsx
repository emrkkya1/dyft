import { router } from 'expo-router';
import { Bike, BookOpen, Brain, Brush, Camera, Check, Code2, Coffee, Dumbbell, Flame, Heart, Languages, Laptop, Moon, Music2, PenLine, Trophy, Utensils, X } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Modal } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';

import { setSelectedChainId } from '@/lib/chain-data';
import { supabase } from '@/lib/supabase';
import { Pressable, ScrollView, Text, TextInput, View, SafeAreaView } from '@/tw';

const colors = [
  { id: 'blue', value: '#466BE8' }, { id: 'vermillion', value: '#E76855' }, { id: 'green', value: '#19A58A' }, { id: 'purple', value: '#A86CCB' },
  { id: 'indigo', value: '#6255C9' }, { id: 'rose', value: '#E65B89' }, { id: 'amber', value: '#E3A624' }, { id: 'teal', value: '#2A9CA7' },
  { id: 'plum', value: '#8C4C91' }, { id: 'sky', value: '#62A7D8' }, { id: 'moss', value: '#779A48' }, { id: 'clay', value: '#B8734B' }
];

const icons = [
  { id: 'book', label: 'Reading', Icon: BookOpen }, { id: 'pen', label: 'Writing', Icon: PenLine }, { id: 'dumbbell', label: 'Training', Icon: Dumbbell }, { id: 'heart', label: 'Wellness', Icon: Heart },
  { id: 'bike', label: 'Cycling', Icon: Bike }, { id: 'brain', label: 'Study', Icon: Brain }, { id: 'brush', label: 'Art', Icon: Brush }, { id: 'camera', label: 'Photo', Icon: Camera },
  { id: 'code', label: 'Coding', Icon: Code2 }, { id: 'coffee', label: 'Ritual', Icon: Coffee }, { id: 'flame', label: 'Focus', Icon: Flame }, { id: 'laptop', label: 'Work', Icon: Laptop },
  { id: 'language', label: 'Language', Icon: Languages }, { id: 'moon', label: 'Sleep', Icon: Moon }, { id: 'music', label: 'Music', Icon: Music2 }, { id: 'trophy', label: 'Practice', Icon: Trophy },
  { id: 'utensils', label: 'Food', Icon: Utensils }
];

const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function CreateChainScreen(): React.ReactNode {
  const queryClient = useQueryClient();
  const [chainName, setChainName] = useState('');
  const [chainDescription, setChainDescription] = useState('');
  const [goalName, setGoalName] = useState('');
  const [description, setDescription] = useState('');
  const [daily, setDaily] = useState(true);
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5, 6, 7]);
  const [color, setColor] = useState('blue');
  const [icon, setIcon] = useState('book');
  const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const selectedIcon = icons.find((item) => item.id === icon) ?? icons[0];
  const SelectedIcon = selectedIcon.Icon;

  function toggleDay(day: number): void {
    setDays((current) => current.includes(day) ? current.filter((item) => item !== day) : [...current, day].sort());
  }

  async function createChain(): Promise<void> {
    if (!chainName.trim() || !goalName.trim() || (!daily && days.length === 0)) return;
    setIsSaving(true);
    if (supabase) {
      const { data, error } = await supabase.rpc('create_chain', {
        p_name: chainName,
        p_description: chainDescription,
        p_timezone: timezone,
        p_goal_name: goalName,
        p_goal_description: description,
        p_goal_icon: icon,
        p_schedule_kind: daily ? 'daily' : 'weekdays',
        p_weekdays: daily ? [1, 2, 3, 4, 5, 6, 7] : days,
        p_color: color
      });
      setIsSaving(false);
      if (error) return Alert.alert('Could not create chain', error.message);
      if (data) await setSelectedChainId(data);
      await queryClient.invalidateQueries({ queryKey: ['chains'] });
    } else {
      setIsSaving(false);
    }
    router.replace('/(tabs)');
  }

  return (
    <SafeAreaView className="flex-1 bg-paper" edges={['top', 'bottom']}>
      <View className="flex-row items-center justify-between px-5 pb-2 pt-4"><View><Text className="text-xs uppercase tracking-[3px] text-ink-muted" style={{ fontFamily: 'Manrope_700Bold' }}>DYFT / NEW</Text><Text className="text-4xl text-ink" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>Start a chain</Text></View><Pressable accessibilityLabel="Close" className="h-10 w-10 items-center justify-center rounded-full border border-rule bg-paper-raised" onPress={() => router.back()}><X color="#17201C" size={21} /></Pressable></View>
      <ScrollView contentContainerClassName="gap-6 px-5 pb-12 pt-5">
        <View className="rounded-[28px] border border-rule bg-paper-raised p-5"><Text className="text-sm text-ink-muted" style={{ fontFamily: 'Manrope_600SemiBold' }}>First, give your promise a shape. Friends can add a completely different goal later.</Text></View>
        <Field label="Your goal" onChangeText={setGoalName} placeholder="Read every day" value={goalName} />
        <Field label="A small note" multiline onChangeText={setDescription} placeholder="A little before bed" value={description} />
        <View className="gap-3"><Label>When does it count?</Label><View className="flex-row gap-2"><Choice active={daily} label="Every day" onPress={() => { setDaily(true); setDays([1, 2, 3, 4, 5, 6, 7]); }} /><Choice active={!daily} label="Choose days" onPress={() => setDaily(false)} /></View>{!daily ? <View className="mt-1 flex-row justify-between rounded-2xl border border-rule bg-paper-raised p-2">{weekdays.map((day, index) => <Pressable accessibilityLabel={`Schedule ${day}`} accessibilityRole="checkbox" accessibilityState={{ checked: days.includes(index + 1) }} className={`h-10 w-10 items-center justify-center rounded-xl ${days.includes(index + 1) ? 'bg-lime' : 'bg-paper'}`} key={`${day}-${index}`} onPress={() => toggleDay(index + 1)}><Text className="text-sm text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>{day}</Text></Pressable>)}</View> : null}</View>
        <View className="gap-3"><Label>Your goal icon</Label><Pressable accessibilityHint="Opens the icon picker" accessibilityLabel={`Goal icon: ${selectedIcon.label}`} className="flex-row items-center justify-between rounded-3xl border border-rule bg-paper-raised p-4" onPress={() => setIsIconPickerOpen(true)}><View className="flex-row items-center gap-3"><View className="h-12 w-12 items-center justify-center rounded-2xl bg-lime"><SelectedIcon color="#17201C" size={24} strokeWidth={2.1} /></View><View><Text className="text-base text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>{selectedIcon.label}</Text><Text className="text-sm text-ink-muted">Tap to change</Text></View></View><Text className="text-sm text-ink-muted" style={{ fontFamily: 'Manrope_600SemiBold' }}>Browse</Text></Pressable></View>
        <View className="gap-3"><Label>Your color</Label><View className="flex-row flex-wrap gap-3 rounded-3xl border border-rule bg-paper-raised p-4">{colors.map((item) => <Pressable accessibilityLabel={`Choose ${item.id}`} accessibilityRole="radio" accessibilityState={{ selected: color === item.id }} className={`h-10 w-10 items-center justify-center rounded-full ${color === item.id ? 'border-2 border-ink' : ''}`} key={item.id} onPress={() => setColor(item.id)} style={{ backgroundColor: item.value }}><>{color === item.id ? <Check color="#FFFFFF" size={18} strokeWidth={3} /> : null}</></Pressable>)}</View></View>
        <Field label="Name this chain" onChangeText={setChainName} placeholder="Night readers" value={chainName} />
        <Field label="What is this chain about?" multiline onChangeText={setChainDescription} placeholder="Read before bed, together." value={chainDescription} />
        <View className="rounded-3xl border border-rule bg-paper-raised p-5"><Text className="text-sm text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>Timezone: {timezone}</Text><Text className="mt-1 text-sm text-ink-muted">This keeps every shared day unambiguous and cannot change later.</Text></View>
        <Pressable className="items-center rounded-[22px] bg-lime px-5 py-4 disabled:opacity-40" disabled={!chainName.trim() || !goalName.trim() || isSaving || (!daily && days.length === 0)} onPress={createChain}><Text className="text-base text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>{isSaving ? 'Creating...' : 'Create chain'}</Text></Pressable>
      </ScrollView>
      <IconPicker icon={icon} isOpen={isIconPickerOpen} onClose={() => setIsIconPickerOpen(false)} onSelect={(nextIcon) => { setIcon(nextIcon); setIsIconPickerOpen(false); }} />
    </SafeAreaView>
  );
}

function IconPicker(props: { icon: string; isOpen: boolean; onClose: () => void; onSelect: (icon: string) => void }): React.ReactNode {
  const { icon, isOpen, onClose, onSelect } = props;
  return <Modal animationType="slide" onRequestClose={onClose} transparent visible={isOpen}><View className="flex-1 justify-end bg-[#17201C]/35"><View className="max-h-[82%] rounded-t-[32px] bg-paper px-5 pb-9 pt-5"><View className="mb-5 flex-row items-center justify-between"><View><Text className="text-xs uppercase tracking-[3px] text-ink-muted" style={{ fontFamily: 'Manrope_700Bold' }}>YOUR MARK</Text><Text className="text-3xl text-ink" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>Pick an icon</Text></View><Pressable accessibilityLabel="Close icon picker" className="h-10 w-10 items-center justify-center rounded-full border border-rule bg-paper-raised" onPress={onClose}><X color="#17201C" size={20} /></Pressable></View><ScrollView contentContainerClassName="flex-row flex-wrap gap-3 pb-4">{icons.map(({ id, label, Icon }) => <Pressable accessibilityLabel={`Choose ${label} icon`} accessibilityRole="radio" accessibilityState={{ selected: icon === id }} className={`w-[22%] items-center gap-2 rounded-2xl border p-3 ${icon === id ? 'border-ink bg-lime' : 'border-rule bg-paper-raised'}`} key={id} onPress={() => onSelect(id)}><Icon color="#17201C" size={23} strokeWidth={2.1} /><Text className="text-center text-[10px] text-ink" style={{ fontFamily: 'Manrope_600SemiBold' }}>{label}</Text></Pressable>)}</ScrollView></View></View></Modal>;
}

function Label(props: { children: React.ReactNode }): React.ReactNode {
  return <Text className="text-base text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>{props.children}</Text>;
}

function Field(props: { label: string; multiline?: boolean; onChangeText: (value: string) => void; placeholder: string; value: string }): React.ReactNode {
  const { label, multiline = false, onChangeText, placeholder, value } = props;
  return <View className="gap-2"><Label>{label}</Label><TextInput accessibilityLabel={label} className={`rounded-3xl border border-rule bg-paper-raised px-4 py-4 text-base text-ink ${multiline ? 'min-h-28' : ''}`} multiline={multiline} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#68736C" textAlignVertical={multiline ? 'top' : 'center'} value={value} /></View>;
}

function Choice(props: { active: boolean; label: string; onPress: () => void }): React.ReactNode {
  const { active, label, onPress } = props;
  return <Pressable className={`rounded-full px-4 py-2.5 ${active ? 'bg-lime' : 'border border-rule bg-paper-raised'}`} onPress={onPress}><Text className="text-sm text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>{label}</Text></Pressable>;
}
