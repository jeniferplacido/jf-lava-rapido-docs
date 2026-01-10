---
sidebar_position: 4
last_update:
  date: 2026-01-06
  author: Jenifer
---

# Arquitetura Mobile (App Funcionários)

Detalhamento completo do aplicativo mobile para funcionários.

---

## Estrutura do Projeto Mobile
```
mobile/
├── src/
│   ├── screens/             # Telas da aplicação
│   │   ├── auth/
│   │   │   └── LoginScreen.tsx
│   │   ├── home/
│   │   │   ├── HomeScreen.tsx
│   │   │   └── MinhaSemanaScreen.tsx
│   │   ├── atendimento/
│   │   │   ├── NovoAtendimentoScreen.tsx
│   │   │   ├── FinalizarAtendimentoScreen.tsx
│   │   │   └── BuscarHistoricoScreen.tsx
│   │   └── profile/
│   │       └── ProfileScreen.tsx
│   ├── components/          # Componentes reutilizáveis
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   └── Badge.tsx
│   │   ├── camera/
│   │   │   └── CameraView.tsx
│   │   ├── forms/
│   │   │   └── ServiceSelector.tsx
│   │   └── shared/
│   │       ├── Header.tsx
│   │       ├── Loading.tsx
│   │       └── EmptyState.tsx
│   ├── navigation/          # Navegação
│   │   ├── AppNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   └── TabNavigator.tsx
│   ├── hooks/               # Custom hooks
│   │   ├── useAuth.ts
│   │   ├── useAtendimentos.ts
│   │   ├── useCamera.ts
│   │   └── useOfflineSync.ts
│   ├── services/            # API services
│   │   ├── api.ts
│   │   ├── atendimentoService.ts
│   │   ├── authService.ts
│   │   └── storageService.ts
│   ├── store/               # Estado global (Zustand)
│   │   ├── authStore.ts
│   │   ├── atendimentoStore.ts
│   │   └── offlineStore.ts
│   ├── utils/               # Utilitários
│   │   ├── formatters.ts
│   │   ├── validators.ts
│   │   ├── imageCompression.ts
│   │   └── constants.ts
│   ├── types/               # TypeScript types
│   │   └── index.ts
│   └── App.tsx              # Entry point
├── assets/
│   ├── images/
│   ├── icons/
│   └── fonts/
├── app.json                 # Expo config
├── package.json
├── tsconfig.json
└── babel.config.js
```

---

## Stack e Dependências
```json
{
  "dependencies": {
    "react": "18.2.0",
    "react-native": "0.73.2",
    "expo": "~50.0.0",
    "expo-camera": "~14.0.0",
    "expo-image-picker": "~14.7.0",
    "expo-image-manipulator": "~11.8.0",
    "expo-file-system": "~16.0.0",
    "expo-secure-store": "~12.8.0",
    "@react-navigation/native": "^6.1.9",
    "@react-navigation/stack": "^6.3.20",
    "@react-navigation/bottom-tabs": "^6.5.11",
    "zustand": "^4.4.7",
    "axios": "^1.6.2",
    "@supabase/supabase-js": "^2.39.0",
    "react-hook-form": "^7.49.2",
    "zod": "^3.22.4",
    "date-fns": "^3.0.6",
    "react-native-toast-message": "^2.2.0",
    "@react-native-async-storage/async-storage": "^1.21.0",
    "react-native-gesture-handler": "~2.14.0",
    "react-native-reanimated": "~3.6.1"
  },
  "devDependencies": {
    "@babel/core": "^7.20.0",
    "@types/react": "~18.2.45",
    "typescript": "^5.3.3"
  }
}
```

---

## Navegação

### `navigation/AppNavigator.tsx`
```typescript
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '@/store/authStore';
import { AuthNavigator } from './AuthNavigator';
import { TabNavigator } from './TabNavigator';
import { LoadingScreen } from '@/screens/LoadingScreen';

const Stack = createStackNavigator();

export function AppNavigator() {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <LoadingScreen />;
  }
  
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Stack.Screen name="Main" component={TabNavigator} />
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
```

---

### `navigation/TabNavigator.tsx`
```typescript
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, FileText, User } from 'lucide-react-native';
import { HomeScreen } from '@/screens/home/HomeScreen';
import { MinhaSemanaScreen } from '@/screens/home/MinhaSemanaScreen';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';

const Tab = createBottomTabNavigator();

export function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#3b82f6',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: {
          paddingBottom: 8,
          paddingTop: 8,
          height: 60
        },
        headerShown: false
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Início',
          tabBarIcon: ({ color, size }) => (
            <Home color={color} size={size} />
          )
        }}
      />
      
      <Tab.Screen
        name="MinhaSemana"
        component={MinhaSemanaScreen}
        options={{
          title: 'Minha Semana',
          tabBarIcon: ({ color, size }) => (
            <FileText color={color} size={size} />
          )
        }}
      />
      
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <User color={color} size={size} />
          )
        }}
      />
    </Tab.Navigator>
  );
}
```

---

## Telas Principais

### `screens/atendimento/NovoAtendimentoScreen.tsx`
```typescript
import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ServiceSelector } from '@/components/forms/ServiceSelector';
import { CameraView } from '@/components/camera/CameraView';
import { useAtendimentos } from '@/hooks/useAtendimentos';
import { useCamera } from '@/hooks/useCamera';
import Toast from 'react-native-toast-message';
import { compressImage } from '@/utils/imageCompression';

export function NovoAtendimentoScreen() {
  const navigation = useNavigation();
  const { criar, loading } = useAtendimentos();
  const { takePicture } = useCamera();
  
  const [placa, setPlaca] = useState('');
  const [clienteNome, setClienteNome] = useState('');
  const [servicosSelecionados, setServicosSelecionados] = useState<string[]>([]);
  const [formaPagamento, setFormaPagamento] = useState('pix');
  const [fotoAntes, setFotoAntes] = useState<string | null>(null);
  const [cameraVisible, setCameraVisible] = useState(false);
  
  const handleTirarFotoAntes = async () => {
    const photo = await takePicture();
    if (photo) {
      // Comprimir imagem
      const compressed = await compressImage(photo.uri);
      setFotoAntes(compressed);
      Toast.show({
        type: 'success',
        text1: 'Foto capturada!',
        position: 'bottom'
      });
    }
  };
  
  const handleSubmit = async () => {
    try {
      // Validações básicas
      if (!placa || placa.length < 7) {
        Toast.show({
          type: 'error',
          text1: 'Placa inválida',
          position: 'bottom'
        });
        return;
      }
      
      if (servicosSelecionados.length === 0) {
        Toast.show({
          type: 'error',
          text1: 'Selecione pelo menos 1 serviço',
          position: 'bottom'
        });
        return;
      }
      
      // Criar atendimento
      await criar({
        placa: placa.toUpperCase(),
        cliente_nome: clienteNome,
        servicos: servicosSelecionados,
        forma_pagamento: formaPagamento,
        foto_antes: fotoAntes
      });
      
      Toast.show({
        type: 'success',
        text1: '✅ Atendimento registrado!',
        position: 'bottom'
      });
      
      navigation.goBack();
      
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Erro ao criar atendimento',
        text2: error.message,
        position: 'bottom'
      });
    }
  };
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Novo Atendimento</Text>
        
        {/* Foto ANTES */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Foto ANTES</Text>
          {fotoAntes ? (
            <View>
              <Image source={{ uri: fotoAntes }} style={styles.photoPreview} />
              <Button
                title="Tirar Novamente"
                variant="outline"
                onPress={handleTirarFotoAntes}
              />
            </View>
          ) : (
            <Button
              title="📷 Tirar Foto"
              onPress={handleTirarFotoAntes}
            />
          )}
        </View>
        
        {/* Placa */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Placa do Veículo</Text>
          <Input
            placeholder="ABC-1234"
            value={placa}
            onChangeText={setPlaca}
            autoCapitalize="characters"
            maxLength={8}
          />
        </View>
        
        {/* Nome do Cliente */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nome do Cliente (opcional)</Text>
          <Input
            placeholder="João Silva"
            value={clienteNome}
            onChangeText={setClienteNome}
          />
        </View>
        
        {/* Serviços */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Serviços</Text>
          <ServiceSelector
            selected={servicosSelecionados}
            onSelect={setServicosSelecionados}
          />
        </View>
        
        {/* Forma de Pagamento */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Forma de Pagamento</Text>
          <View style={styles.paymentOptions}>
            {['pix', 'dinheiro', 'debito', 'credito'].map(forma => (
              <Button
                key={forma}
                title={forma.toUpperCase()}
                variant={formaPagamento === forma ? 'default' : 'outline'}
                onPress={() => setFormaPagamento(forma)}
                style={styles.paymentButton}
              />
            ))}
          </View>
        </View>
        
        {/* Submit */}
        <Button
          title="Iniciar Atendimento"
          onPress={handleSubmit}
          loading={loading}
          style={styles.submitButton}
        />
      </View>
      
      {/* Camera Modal */}
      {cameraVisible && (
        <CameraView
          onCapture={(uri) => {
            setFotoAntes(uri);
            setCameraVisible(false);
          }}
          onClose={() => setCameraVisible(false)}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  content: {
    padding: 16
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24
  },
  section: {
    marginBottom: 24
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8
  },
  photoPreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 8
  },
  paymentOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  paymentButton: {
    flex: 1,
    minWidth: '45%'
  },
  submitButton: {
    marginTop: 16,
    marginBottom: 32
  }
});
```

---

### `screens/home/MinhaSemanaScreen.tsx`
```typescript
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Loading } from '@/components/shared/Loading';
import { useMinhaSemana } from '@/hooks/useMinhaSemana';
import { formatCurrency, formatDate } from '@/utils/formatters';

export function MinhaSemanaScreen() {
  const { dados, loading, fetchMinhaSemana } = useMinhaSemana();
  
  useEffect(() => {
    fetchMinhaSemana();
  }, []);
  
  if (loading) {
    return <Loading />;
  }
  
  if (!dados) {
    return (
      <View style={styles.emptyState}>
        <Text>Sem dados disponíveis</Text>
      </View>
    );
  }
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <Text style={styles.title}>Minha Semana</Text>
        <Text style={styles.subtitle}>
          {formatDate(dados.semana.inicio)} a {formatDate(dados.semana.fim)}
        </Text>
        
        {/* Saldo Card */}
        <Card style={[styles.saldoCard, {
          backgroundColor: dados.saldo_liquido >= 0 ? '#10b981' : '#ef4444'
        }]}>
          <Text style={styles.saldoLabel}>A RECEBER</Text>
          <Text style={styles.saldoValor}>
            {formatCurrency(dados.saldo_liquido)}
          </Text>
          <Text style={styles.saldoInfo}>
            Pagamento: Sexta, {formatDate(dados.data_pagamento)}
          </Text>
        </Card>
        
        {/* Calendário de Dias */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Dias Trabalhados</Text>
          <View style={styles.calendario}>
            {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((dia, index) => {
              const presenca = dados.presencas[index];
              const isToday = presenca?.dia_semana === new Date().getDay();
              
              return (
                <View key={index} style={styles.diaContainer}>
                  <Text style={styles.diaLabel}>{dia}</Text>
                  <View style={[
                    styles.diaCirculo,
                    presenca?.presente && styles.diaPresente,
                    isToday && styles.diaHoje
                  ]}>
                    <Text style={styles.diaTexto}>
                      {presenca?.presente ? '✓' : '-'}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </Card>
        
        {/* Detalhes */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Detalhes</Text>
          <View style={styles.detalhesRow}>
            <Text style={styles.detalhesLabel}>Dias trabalhados:</Text>
            <Text style={styles.detalhesValor}>{dados.dias_trabalhados}</Text>
          </View>
          <View style={styles.detalhesRow}>
            <Text style={styles.detalhesLabel}>Diária:</Text>
            <Text style={styles.detalhesValor}>
              {formatCurrency(dados.valor_diaria)}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.detalhesRow}>
            <Text style={styles.detalhesLabel}>Bruto:</Text>
            <Text style={styles.detalhesValor}>
              {formatCurrency(dados.total_bruto)}
            </Text>
          </View>
          <View style={styles.detalhesRow}>
            <Text style={styles.detalhesLabel}>Vales:</Text>
            <Text style={[styles.detalhesValor, styles.valesValor]}>
              -{formatCurrency(dados.total_vales)}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.detalhesRow}>
            <Text style={styles.detalhesLabelBold}>Líquido:</Text>
            <Text style={styles.detalhesValorBold}>
              {formatCurrency(dados.saldo_liquido)}
            </Text>
          </View>
        </Card>
        
        {/* Vales desta Semana */}
        {dados.vales.length > 0 && (
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Vales desta Semana</Text>
            {dados.vales.map((vale, index) => (
              <View key={index} style={styles.valeItem}>
                <View>
                  <Text style={styles.valeData}>
                    {formatDate(vale.data)}
                  </Text>
                  {vale.observacao && (
                    <Text style={styles.valeObs}>{vale.observacao}</Text>
                  )}
                </View>
                <Text style={styles.valeValor}>
                  {formatCurrency(vale.valor)}
                </Text>
              </View>
            ))}
            <View style={styles.valeTotalRow}>
              <Text style={styles.valeTotalLabel}>Total:</Text>
              <Text style={styles.valeTotalValor}>
                {formatCurrency(dados.total_vales)}
              </Text>
            </View>
          </Card>
        )}
        
        {/* Histórico de Pagamentos */}
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Histórico de Pagamentos</Text>
          {/* Implementar lista de pagamentos anteriores */}
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  content: {
    padding: 16
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24
  },
  saldoCard: {
    padding: 24,
    marginBottom: 16,
    alignItems: 'center'
  },
  saldoLabel: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
    marginBottom: 8
  },
  saldoValor: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8
  },
  saldoInfo: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9
  },
  card: {
    padding: 16,
    marginBottom: 16
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16
  },
  calendario: {
    flexDirection: 'row',
    justifyContent: 'space-around'
  },
  diaContainer: {
    alignItems: 'center'
  },
  diaLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4
  },
  diaCirculo: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e5e5e5',
    justifyContent: 'center',
    alignItems: 'center'
  },
  diaPresente: {
    backgroundColor: '#10b981'
  },
  diaHoje: {
    borderWidth: 2,
    borderColor: '#3b82f6'
  },
  diaTexto: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff'
  },
  detalhesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  detalhesLabel: {
    fontSize: 16,
    color: '#666'
  },
  detalhesValor: {
    fontSize: 16,
    fontWeight: '500'
  },
  detalhesLabelBold: {
    fontSize: 18,
    fontWeight: 'bold'
  },
  detalhesValorBold: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10b981'
  },
  valesValor: {
    color: '#ef4444'
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e5e5',
    marginVertical: 12
  },
  valeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  valeData: {
    fontSize: 14,
    fontWeight: '500'
  },
  valeObs: {
    fontSize: 12,
    color: '#666',
    marginTop: 2
  },
  valeValor: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444'
  },
  valeTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 2,
    borderTopColor: '#e5e5e5'
  },
  valeTotalLabel: {
    fontSize: 16,
    fontWeight: 'bold'
  },
  valeTotalValor: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ef4444'
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  }
});
```

---

## Componentes Essenciais

### `components/camera/CameraView.tsx`
```typescript
import { useState, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { Camera, CameraType } from 'expo-camera';
import { Button } from '@/components/ui/Button';
import { X, FlipHorizontal } from 'lucide-react-native';

interface Props {
  onCapture: (uri: string) => void;
  onClose: () => void;
}

export function CameraView({ onCapture, onClose }: Props) {
  const [type, setType] = useState(CameraType.back);
  const [permission, requestPermission] = Camera.useCameraPermissions();
  const cameraRef = useRef<Camera>(null);
  
  if (!permission) {
    return <View />;
  }
  
  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>
          Precisamos da sua permissão para usar a câmera
        </Text>
        <Button title="Permitir" onPress={requestPermission} />
      </View>
    );
  }
  
  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false
      });
      onCapture(photo.uri);
    }
  };
  
  const toggleCameraType = () => {
    setType(current =>
      current === CameraType.back ? CameraType.front : CameraType.back
    );
  };
  
  return (
    <View style={styles.container}>
      <Camera
        ref={cameraRef}
        style={styles.camera}
        type={type}
      >
        <View style={styles.overlay}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X color="#fff" size={32} />
            </TouchableOpacity>
          </View>
          
          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity onPress={toggleCameraType} style={styles.flipButton}>
              <FlipHorizontal color="#fff" size={32} />
            </TouchableOpacity>
            
            <TouchableOpacity onPress={takePicture} style={styles.captureButton}>
              <View style={styles.captureInner} />
            </TouchableOpacity>
            
            <View style={{ width: 60 }} />
          </View>
        </View>
      </Camera>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  camera: {
    flex: 1
  },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'space-between'
  },
  header: {
    padding: 20,
    alignItems: 'flex-end'
  },
  closeButton: {
    padding: 10
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 40,
    paddingHorizontal: 20
  },
  flipButton: {
    padding: 10
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#fff'
  },
  captureInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#000'
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  permissionText: {
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 16
  }
});
```

---

## Hooks Customizados

### `hooks/useOfflineSync.ts`
```typescript
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { atendimentoService } from '@/services/atendimentoService';
import Toast from 'react-native-toast-message';

const OFFLINE_QUEUE_KEY = '@jf_offline_queue';

export function useOfflineSync() {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  
  // Monitorar conexão
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected ?? false);
      
      // Se voltou online, tentar sincronizar
      if (state.isConnected) {
        syncPendingOperations();
      }
    });
    
    return () => unsubscribe();
  }, []);
  
  // Carregar contador de pendentes
  useEffect(() => {
    loadPendingCount();
  }, []);
  
  const loadPendingCount = async () => {
    try {
      const queue = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
      if (queue) {
        const items = JSON.parse(queue);
        setPendingCount(items.length);
      }
    } catch (error) {
      console.error('Erro ao carregar pendentes:', error);
    }
  };
  
  // Adicionar operação à fila
  const addToQueue = async (operation: {
    type: 'criar_atendimento' | 'finalizar_atendimento';
    data: any;
  }) => {
    try {
      const queue = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
      const items = queue ? JSON.parse(queue) : [];
      
      items.push({
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        ...operation
      });
      
      await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(items));
      setPendingCount(items.length);
      
      Toast.show({
        type: 'info',
        text1: '📱 Salvo offline',
        text2: 'Será sincronizado quando conectar',
        position: 'bottom'
      });
      
    } catch (error) {
      console.error('Erro ao adicionar à fila:', error);
    }
  };
  
  // Sincronizar operações pendentes
  const syncPendingOperations = async () => {
    try {
      const queue = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
      if (!queue) return;
      
      const items = JSON.parse(queue);
      if (items.length === 0) return;
      
      let successCount = 0;
      const failed: any[] = [];
      
      // Processar cada item
      for (const item of items) {
        try {
          if (item.type === 'criar_atendimento') {
            await atendimentoService.criar(item.data);
          } else if (item.type === 'finalizar_atendimento') {
            await atendimentoService.finalizar(item.data.id, item.data);
          }
          successCount++;
        } catch (error) {
          console.error('Erro ao sincronizar item:', error);
          failed.push(item);
        }
      }
      
      // Atualizar fila (manter apenas os que falharam)
      await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(failed));
      setPendingCount(failed.length);
      
      // Notificar usuário
      if (successCount > 0) {
        Toast.show({
          type: 'success',
          text1: '✅ Sincronizado!',
          text2: `${successCount} operação(ões) enviada(s)`,
          position: 'bottom'
        });
      }
      
    } catch (error) {
      console.error('Erro ao sincronizar:', error);
    }
  };
  
  return {
    isOnline,
    pendingCount,
    addToQueue,
    syncPendingOperations
  };
}
```

---

## Utilitários

### `utils/imageCompression.ts`
```typescript
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

export async function compressImage(uri: string): Promise<string> {
  try {
    // Comprimir imagem
    const result = await manipulateAsync(
      uri,
      [
        { resize: { width: 1200 } } // Redimensionar mantendo aspect ratio
      ],
      {
        compress: 0.8, // 80% de qualidade
        format: SaveFormat.JPEG
      }
    );
    
    return result.uri;
  } catch (error) {
    console.error('Erro ao comprimir imagem:', error);
    return uri; // Retorna original se falhar
  }
}

// Validar tamanho da imagem
export async function getImageSize(uri: string): Promise<number> {
  const response = await fetch(uri);
  const blob = await response.blob();
  return blob.size;
}

// Verificar se precisa comprimir
export async function shouldCompress(uri: string, maxSize: number = 1048576): Promise<boolean> {
  const size = await getImageSize(uri);
  return size > maxSize; // > 1MB por padrão
}
```

---

## Configuração Expo

### `app.json`
```json
{
  "expo": {
    "name": "JF Lava-Rápido",
    "slug": "jf-lavarapido",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#3b82f6"
    },
    "assetBundlePatterns": [
      "**/*"
    ],
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.jflavarapido.app",
      "infoPlist": {
        "NSCameraUsageDescription": "Precisamos da câmera para tirar fotos dos veículos",
        "NSPhotoLibraryUsageDescription": "Precisamos acessar fotos para selecionar imagens"
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#3b82f6"
      },
      "package": "com.jflavarapido.app",
      "permissions": [
        "CAMERA",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE"
      ]
    },
    "plugins": [
      [
        "expo-camera",
        {
          "cameraPermission": "Permitir acesso à câmera para tirar fotos dos veículos"
        }
      ]
    ],
    "extra": {
      "eas": {
        "projectId": "your-project-id"
      }
    }
  }
}
```

---

## Build & Deploy

### EAS Build Configuration
```json
// eas.json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "apk"
      }
    }
  },
  "submit": {
    "production": {}
  }
}
```

### Build Commands
```bash
# Development build
eas build --platform android --profile development

# Preview (APK para testes internos)
eas build --platform android --profile preview

# Production (Para Google Play)
eas build --platform android --profile production

# OTA Update (sem rebuild)
eas update --branch production
```

---

## Testing

### Component Tests
```typescript
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { NovoAtendimentoScreen } from '@/screens/atendimento/NovoAtendimentoScreen';

describe('NovoAtendimentoScreen', () => {
  it('deve validar placa inválida', async () => {
    const { getByPlaceholderText, getByText } = render(
      <NovoAtendimentoScreen />
    );
    
    const input = getByPlaceholderText('ABC-1234');
    fireEvent.changeText(input, 'INVALIDO');
    
    const button = getByText('Iniciar Atendimento');
    fireEvent.press(button);
    
    await waitFor(() => {
      expect(getByText('Placa inválida')).toBeTruthy();
    });
  });
});
```

---