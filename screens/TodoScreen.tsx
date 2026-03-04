import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    StatusBar,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';

type Priority = 'high' | 'medium' | 'low';

type Todo = {
    id: string;
    text: string;
    completed: boolean;
    priority: Priority;
};

const PRIORITY_COLORS: Record<Priority, string> = {
    high: '#FF4757',
    medium: '#FFA502',
    low: '#2ED573',
};

const INITIAL_TODOS: Todo[] = [
    { id: '1', text: 'Design the app UI', completed: true, priority: 'high' },
    { id: '2', text: 'Write unit tests', completed: false, priority: 'medium' },
    { id: '3', text: 'Review pull requests', completed: false, priority: 'low' },
];

export default function TodoScreen() {
    const [todos, setTodos] = useState<Todo[]>(INITIAL_TODOS);
    const [inputText, setInputText] = useState('');
    const [selectedPriority, setSelectedPriority] = useState<Priority>('medium');
    const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');

    const completedCount = todos.filter((t) => t.completed).length;
    const progress = todos.length > 0 ? completedCount / todos.length : 0;

    const filteredTodos = todos.filter((t) => {
        if (filter === 'active') return !t.completed;
        if (filter === 'done') return t.completed;
        return true;
    });

    const addTodo = () => {
        const trimmed = inputText.trim();
        if (!trimmed) return;
        setTodos([
            ...todos,
            { id: Date.now().toString(), text: trimmed, completed: false, priority: selectedPriority },
        ]);
        setInputText('');
    };

    const toggleTodo = (id: string) => {
        setTodos(todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
    };

    const deleteTodo = (id: string) => {
        setTodos(todos.filter((t) => t.id !== id));
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <StatusBar barStyle="light-content" />

            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>My Tasks</Text>
                    <Text style={styles.subGreeting}>
                        {completedCount} of {todos.length} completed
                    </Text>
                </View>
                <View style={styles.progressCircle}>
                    <Text style={styles.progressText}>{Math.round(progress * 100)}%</Text>
                </View>
            </View>

            {/* Progress bar */}
            <View style={styles.progressBarTrack}>
                <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
            </View>

            {/* Filter tabs */}
            <View style={styles.filterRow}>
                {(['all', 'active', 'done'] as const).map((f) => (
                    <TouchableOpacity
                        key={f}
                        style={[styles.filterTab, filter === f && styles.filterTabActive]}
                        onPress={() => setFilter(f)}
                    >
                        <Text style={[styles.filterTabText, filter === f && styles.filterTabTextActive]}>
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Todo list */}
            <FlatList
                data={filteredTodos}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyIcon}>✓</Text>
                        <Text style={styles.emptyText}>Nothing here!</Text>
                    </View>
                }
                renderItem={({ item }) => (
                    <View style={[styles.todoCard, item.completed && styles.todoCardDone]}>
                        <TouchableOpacity
                            style={[styles.checkbox, item.completed && styles.checkboxDone]}
                            onPress={() => toggleTodo(item.id)}
                        >
                            {item.completed && <Text style={styles.checkmark}>✓</Text>}
                        </TouchableOpacity>

                        <View style={styles.todoContent}>
                            <Text style={[styles.todoText, item.completed && styles.todoTextDone]}>
                                {item.text}
                            </Text>
                            <View style={[styles.priorityBadge, { backgroundColor: PRIORITY_COLORS[item.priority] + '22' }]}>
                                <View style={[styles.priorityDot, { backgroundColor: PRIORITY_COLORS[item.priority] }]} />
                                <Text style={[styles.priorityLabel, { color: PRIORITY_COLORS[item.priority] }]}>
                                    {item.priority}
                                </Text>
                            </View>
                        </View>

                        <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteTodo(item.id)}>
                            <Text style={styles.deleteIcon}>×</Text>
                        </TouchableOpacity>
                    </View>
                )}
            />

            {/* Input area */}
            <View style={styles.inputArea}>
                {/* Priority selector */}
                <View style={styles.prioritySelector}>
                    {(['high', 'medium', 'low'] as Priority[]).map((p) => (
                        <TouchableOpacity
                            key={p}
                            style={[
                                styles.priorityBtn,
                                { borderColor: PRIORITY_COLORS[p] },
                                selectedPriority === p && { backgroundColor: PRIORITY_COLORS[p] },
                            ]}
                            onPress={() => setSelectedPriority(p)}
                        >
                            <Text
                                style={[
                                    styles.priorityBtnText,
                                    { color: selectedPriority === p ? '#fff' : PRIORITY_COLORS[p] },
                                ]}
                            >
                                {p}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.inputRow}>
                    <TextInput
                        style={styles.input}
                        placeholder="Add a new task…"
                        placeholderTextColor="#666"
                        value={inputText}
                        onChangeText={setInputText}
                        onSubmitEditing={addTodo}
                        returnKeyType="done"
                    />
                    <TouchableOpacity style={styles.addBtn} onPress={addTodo}>
                        <Text style={styles.addBtnText}>+</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F0F14',
    },

    // Header
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 16,
    },
    greeting: {
        fontSize: 32,
        fontWeight: '800',
        color: '#FFFFFF',
        letterSpacing: -0.5,
    },
    subGreeting: {
        fontSize: 14,
        color: '#888',
        marginTop: 4,
    },
    progressCircle: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#1E1E2A',
        borderWidth: 2,
        borderColor: '#6C63FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    progressText: {
        color: '#6C63FF',
        fontSize: 13,
        fontWeight: '700',
    },

    // Progress bar
    progressBarTrack: {
        height: 4,
        backgroundColor: '#1E1E2A',
        marginHorizontal: 24,
        borderRadius: 2,
        marginBottom: 20,
    },
    progressBarFill: {
        height: 4,
        backgroundColor: '#6C63FF',
        borderRadius: 2,
    },

    // Filter tabs
    filterRow: {
        flexDirection: 'row',
        marginHorizontal: 24,
        marginBottom: 16,
        gap: 8,
    },
    filterTab: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#1E1E2A',
    },
    filterTabActive: {
        backgroundColor: '#6C63FF',
    },
    filterTabText: {
        color: '#888',
        fontSize: 13,
        fontWeight: '600',
    },
    filterTabTextActive: {
        color: '#fff',
    },

    // List
    listContent: {
        paddingHorizontal: 24,
        paddingBottom: 16,
        gap: 10,
    },
    emptyState: {
        alignItems: 'center',
        paddingTop: 60,
    },
    emptyIcon: {
        fontSize: 40,
        color: '#333',
    },
    emptyText: {
        color: '#555',
        fontSize: 16,
        marginTop: 8,
    },

    // Todo card
    todoCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1A1A24',
        borderRadius: 14,
        padding: 14,
        gap: 12,
        borderWidth: 1,
        borderColor: '#2A2A38',
    },
    todoCardDone: {
        opacity: 0.5,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#6C63FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxDone: {
        backgroundColor: '#6C63FF',
        borderColor: '#6C63FF',
    },
    checkmark: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '700',
    },
    todoContent: {
        flex: 1,
        gap: 6,
    },
    todoText: {
        color: '#F0F0F0',
        fontSize: 15,
        fontWeight: '500',
    },
    todoTextDone: {
        textDecorationLine: 'line-through',
        color: '#666',
    },
    priorityBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
        gap: 4,
    },
    priorityDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    priorityLabel: {
        fontSize: 11,
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    deleteBtn: {
        width: 28,
        height: 28,
        borderRadius: 8,
        backgroundColor: '#2A2A38',
        justifyContent: 'center',
        alignItems: 'center',
    },
    deleteIcon: {
        color: '#888',
        fontSize: 18,
        lineHeight: 20,
    },

    // Input area
    inputArea: {
        padding: 20,
        paddingBottom: Platform.OS === 'ios' ? 36 : 20,
        backgroundColor: '#13131C',
        borderTopWidth: 1,
        borderTopColor: '#1E1E2A',
        gap: 12,
    },
    prioritySelector: {
        flexDirection: 'row',
        gap: 8,
    },
    priorityBtn: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1.5,
    },
    priorityBtnText: {
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    inputRow: {
        flexDirection: 'row',
        gap: 10,
    },
    input: {
        flex: 1,
        backgroundColor: '#1E1E2A',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        color: '#fff',
        fontSize: 15,
        borderWidth: 1,
        borderColor: '#2A2A38',
    },
    addBtn: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#6C63FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    addBtnText: {
        color: '#fff',
        fontSize: 26,
        lineHeight: 30,
        fontWeight: '400',
    },
})