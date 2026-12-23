#!/bin/bash

palabras=(
"Linea "
)

j=0

while [ $j != 101 ]; do
    for palabra in "${palabras[@]}"; do
        i=1
        j=$(($j+1))
        while [ $i != 10001 ]; do
            echo "${palabra}${i}" >> "doc_${j}.txt";
            i=$(($i+1))
        done
    done
done
