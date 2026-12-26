// Roda uma lista de RaidSimRequest no WoWSims e imprime um resultado por linha.
// Vai em cmd/zsim/main.go dentro do clone do wowsims/forever. montar.sh faz isso.
package main

import (
	"encoding/json"
	"fmt"
	"os"

	"github.com/wowsims/forever/sim"
	"github.com/wowsims/forever/sim/core"
	"github.com/wowsims/forever/sim/core/proto"
	"google.golang.org/protobuf/encoding/protojson"
)

func main() {
	sim.RegisterAll()
	var pedidos []json.RawMessage
	b, err := os.ReadFile(os.Args[1])
	if err == nil {
		err = json.Unmarshal(b, &pedidos)
	}
	if err != nil {
		panic(err)
	}
	for _, p := range pedidos {
		r := &proto.RaidSimRequest{}
		if err := protojson.Unmarshal(p, r); err != nil {
			panic(err)
		}
		if len(r.Encounter.Targets) == 0 { // o boss padrão do simulador
			r.Encounter.Targets = []*proto.Target{core.NewDefaultTarget()}
		}
		res := core.RunRaidSim(r)
		if res.Error != nil {
			fmt.Printf("{\"erro\":%q}\n", res.Error.Message)
			continue
		}
		o, _ := protojson.Marshal(res.RaidMetrics.Parties[0].Players[0])
		fmt.Println(string(o))
	}
}
