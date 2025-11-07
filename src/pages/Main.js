import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import useLocation from "../hooks/useLocation";

export default function Maps() {
  const { coords, errorMsg } = useLocation();
  const [formData, setFormData] = useState({
    nome: "",
    cep: "",
    rua: "",
    numero: "",
    cidade: "",
    estado: "",
  });
  const [usuarios, setUsuarios] = useState([]);
  const [region, setRegion] = useState(null);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isSearchingCep, setIsSearchingCep] = useState(false);
  const [viewMode, setViewMode] = useState("form");

  const initialRegion = useMemo(() => {
    if (region) {
      return region;
    }

    if (coords) {
      return {
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
    }

    return null;
  }, [coords, region]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    const { nome, cep, rua, numero, cidade, estado } = formData;

    if (!nome.trim()) {
      Alert.alert("Campo obrigatório", "Informe o nome do usuário.");
      return;
    }

    if (!numero.trim()) {
      Alert.alert("Campo obrigatório", "Informe o número do endereço.");
      return;
    }

    if (!rua.trim() || !cidade.trim() || !estado.trim()) {
      Alert.alert(
        "Endereço incompleto",
        "Busque o endereço pelo CEP ou preencha Rua, Cidade e Estado manualmente."
      );
      return;
    }

    const enderecoCompleto = `${rua.trim()}, ${numero.trim()}, ${cidade.trim()} - ${estado.trim()}`;

    const enderecoExibicao = cep.trim().length
      ? `${rua.trim()}, ${numero.trim()} | ${cidade.trim()} - ${estado.trim()} (CEP ${cep.trim()})`
      : `${rua.trim()}, ${numero.trim()} | ${cidade.trim()} - ${estado.trim()}`;

    try {
      setIsGeocoding(true);
      const resultados = await Location.geocodeAsync(enderecoCompleto);

      if (!resultados.length) {
        Alert.alert("Endereço não encontrado", "Não foi possível localizar esse endereço. Verifique os dados informados.");
        return;
      }

      const { latitude, longitude } = resultados[0];
      const novaRegiao = {
        latitude,
        longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };

      const novoUsuario = {
        id: Date.now().toString(),
        nome: nome.trim(),
        endereco: enderecoExibicao,
        latitude,
        longitude,
      };

      setUsuarios((prev) => [...prev, novoUsuario]);
      setRegion(novaRegiao);
      setFormData({ nome: "", cep: "", rua: "", numero: "", cidade: "", estado: "" });
      setViewMode("map");
    } catch (error) {
      Alert.alert(
        "Erro ao localizar",
        "Ocorreu um erro ao tentar obter a localização. Tente novamente mais tarde."
      );
      console.error("Erro no geocodeAsync:", error);
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleCepSearch = async () => {
    const cepLimpo = formData.cep.replace(/\D/g, "");

    if (cepLimpo.length !== 8) {
      Alert.alert("CEP inválido", "Informe um CEP com 8 dígitos.");
      return;
    }

    try {
      setIsSearchingCep(true);
      const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const data = await response.json();

      if (data.erro) {
        Alert.alert("CEP não encontrado", "Verifique o número informado e tente novamente.");
        return;
      }

      setFormData((prev) => ({
        ...prev,
        cep: cepLimpo,
        rua: data.logradouro || prev.rua,
        cidade: data.localidade || prev.cidade,
        estado: data.uf || prev.estado,
      }));
    } catch (error) {
      Alert.alert(
        "Erro ao buscar CEP",
        "Não foi possível consultar o CEP. Verifique sua conexão e tente novamente."
      );
      console.error("Erro ao consultar CEP:", error);
    } finally {
      setIsSearchingCep(false);
    }
  };

  if (errorMsg) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}> {errorMsg} </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.switchContainer}>
        <TouchableOpacity
          style={[styles.switchButton, viewMode === "form" && styles.switchButtonActive]}
          onPress={() => setViewMode("form")}
        >
          <Text style={[styles.switchText, viewMode === "form" && styles.switchTextActive]}>
            Cadastro
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.switchButton, viewMode === "map" && styles.switchButtonActive]}
          onPress={() => setViewMode("map")}
        >
          <Text style={[styles.switchText, viewMode === "map" && styles.switchTextActive]}>
            Mapa
          </Text>
        </TouchableOpacity>
      </View>

      {viewMode === "form" ? (
        <ScrollView
          style={styles.form}
          contentContainerStyle={styles.formContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Cadastro de Usuários</Text>

          <TextInput
            style={styles.input}
            placeholder="Nome completo"
            value={formData.nome}
            onChangeText={(value) => handleChange("nome", value)}
          />

          <View style={styles.cepRow}>
            <TextInput
              style={[styles.input, styles.cepInput]}
              placeholder="CEP"
              keyboardType="numeric"
              value={formData.cep}
              onChangeText={(value) => handleChange("cep", value)}
              maxLength={9}
            />
            <TouchableOpacity
              style={[styles.cepButton, isSearchingCep && styles.buttonDisabled]}
              onPress={handleCepSearch}
              disabled={isSearchingCep}
            >
              {isSearchingCep ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Buscar CEP</Text>
              )}
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Rua"
            value={formData.rua}
            onChangeText={(value) => handleChange("rua", value)}
          />
          <TextInput
            style={styles.input}
            placeholder="Número"
            value={formData.numero}
            onChangeText={(value) => handleChange("numero", value)}
          />
          <TextInput
            style={styles.input}
            placeholder="Cidade"
            value={formData.cidade}
            onChangeText={(value) => handleChange("cidade", value)}
          />
          <TextInput
            style={styles.input}
            placeholder="Estado"
            value={formData.estado}
            onChangeText={(value) => handleChange("estado", value)}
            maxLength={2}
          />

          <TouchableOpacity
            style={[styles.button, isGeocoding && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={isGeocoding}
          >
            {isGeocoding ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Adicionar usuário</Text>
            )}
          </TouchableOpacity>

          {!!usuarios.length && (
            <View style={styles.userList}>
              <Text style={styles.listTitle}>Usuários cadastrados</Text>
              {usuarios.map((usuario) => (
                <View key={usuario.id} style={styles.userItem}>
                  <Text style={styles.userName}>{usuario.nome}</Text>
                  <Text style={styles.userAddress}>{usuario.endereco}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      ) : (
        <View style={styles.mapContainer}>
          {initialRegion ? (
            <MapView
              style={styles.map}
              initialRegion={initialRegion}
              region={region || undefined}
              onRegionChangeComplete={(reg) => region && setRegion(reg)}
              showsUserLocation={true}
            >
              {coords && (
                <Marker
                  coordinate={{ latitude: coords.latitude, longitude: coords.longitude }}
                  title="Você está aqui"
                  description="Sua localização atual"
                />
              )}

              {usuarios.map((usuario) => (
                <Marker
                  key={usuario.id}
                  coordinate={{ latitude: usuario.latitude, longitude: usuario.longitude }}
                  title={usuario.nome}
                  description={usuario.endereco}
                />
              ))}
            </MapView>
          ) : (
            <View style={styles.center}>
              <ActivityIndicator size="large" color="#3498db" />
              <Text style={styles.loadingText}>Carregando localização...</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f6fa",
  },
  map: {
    flex: 1,
  },
  mapContainer: {
    flex: 1,
    borderTopWidth: 1,
    borderTopColor: "#dcdde1",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    textAlign: "center",
  },
  errorText: {
    fontSize: 16,
    color: "red",
    textAlign: "center",
  },
  form: {
    flex: 1,
    backgroundColor: "#fff",
  },
  formContent: {
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2f3640",
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: "#dcdde1",
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: "#fff",
  },
  button: {
    height: 48,
    backgroundColor: "#3498db",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  cepRow: {
    flexDirection: "row",
    gap: 12,
  },
  cepInput: {
    flex: 1,
  },
  cepButton: {
    backgroundColor: "#2980b9",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  userList: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#ecf0f1",
    gap: 8,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2f3640",
  },
  userItem: {
    paddingVertical: 6,
  },
  userName: {
    fontSize: 14,
    fontWeight: "600",
  },
  userAddress: {
    fontSize: 12,
    color: "#7f8c8d",
  },
  switchContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#dcdde1",
  },
  switchButton: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  switchButtonActive: {
    borderBottomWidth: 3,
    borderBottomColor: "#3498db",
  },
  switchText: {
    fontSize: 16,
    color: "#7f8c8d",
    fontWeight: "500",
  },
  switchTextActive: {
    color: "#3498db",
    fontWeight: "700",
  },
});
